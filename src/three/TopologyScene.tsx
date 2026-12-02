import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TopologyDevice, TopologyLink } from '../types/osi';
import { createDeviceSprite, createStudioScene, disposeObject3D } from './engine';
import { animateHardwareGroup, buildHardwareDeviceMesh } from './hardwareModels';

interface TopologySceneProps {
  devices: TopologyDevice[];
  links: TopologyLink[];
  selectedDeviceId: string | null;
  onSelectDevice: (id: string) => void;
  activePathIds: string[];
  packetTriggerId: number;
  dark: boolean;
}

const KIND_ACCENTS: Record<TopologyDevice['kind'], { hex: number; css: string }> = {
  desktop: { hex: 0x38bdf8, css: '#38BDF8' },
  laptop: { hex: 0x818cf8, css: '#818CF8' },
  server: { hex: 0x34d399, css: '#34D399' },
  router: { hex: 0xf59e0b, css: '#F59E0B' },
  switch: { hex: 0xfb7185, css: '#FB7185' },
  hub: { hex: 0xfbbf24, css: '#FBBF24' },
  wap: { hex: 0xa78bfa, css: '#A78BFA' },
};

const CABLE_COLORS: Record<TopologyLink['cable'], number> = {
  ethernet: 0x38bdf8,
  fiber: 0x22d3ee,
  wireless: 0xa78bfa,
};

export const TopologyScene: React.FC<TopologySceneProps> = ({
  devices,
  links,
  selectedDeviceId,
  onSelectDevice,
  activePathIds,
  packetTriggerId,
  dark,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dynamicRootRef = useRef<THREE.Group | null>(null);
  const pickMeshesRef = useRef<THREE.Object3D[]>([]);
  const packetStateRef = useRef<{
    points: THREE.Vector3[];
    progress: number;
    active: boolean;
  }>({ points: [], progress: 0, active: false });

  const onSelectRef = useRef(onSelectDevice);
  onSelectRef.current = onSelectDevice;

  // Trigger packet flight whenever activePathIds or packetTriggerId changes
  useEffect(() => {
    if (activePathIds.length >= 2 && packetTriggerId > 0) {
      const map = new Map(devices.map((d) => [d.id, d]));
      const pts = activePathIds
        .map((id) => map.get(id))
        .filter((d): d is TopologyDevice => Boolean(d))
        .map((d) => new THREE.Vector3(d.x, 0.52, d.z));
      if (pts.length >= 2) {
        packetStateRef.current = { points: pts, progress: 0, active: true };
      }
    }
  }, [activePathIds, packetTriggerId, devices]);

  // Mount Three.js engine once per theme change
  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const studio = createStudioScene(mountEl, {
      dark,
      fov: 44,
      cameraPos: [0, 8.2, 10.6],
      groundY: -0.01,
    });
    const { scene, camera, renderer, isSoftwareGl } = studio;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 4.5;
    controls.maxDistance = 22;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 0.2, 0);

    const dynamicRoot = new THREE.Group();
    scene.add(dynamicRoot);
    dynamicRootRef.current = dynamicRoot;

    // Animated packet orb
    const pktOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x34d399,
        emissiveIntensity: 1.8,
      })
    );
    pktOrb.visible = false;
    scene.add(pktOrb);

    // Raycast click to select devices
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickMeshesRef.current, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.deviceId as string;
        if (id) onSelectRef.current(id);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    studio.startLoop((delta, elapsed) => {
      animateHardwareGroup(dynamicRoot, elapsed, delta);
      const ps = packetStateRef.current;
      if (ps.active && ps.points.length >= 2) {
        pktOrb.visible = true;
        ps.progress += delta * 0.48;
        if (ps.progress >= 1) {
          ps.progress = 0; // loop gently so student can inspect path
        }
        const segs = ps.points.length - 1;
        const scaled = ps.progress * segs;
        const idx = Math.min(Math.floor(scaled), segs - 1);
        const frac = scaled - idx;
        pktOrb.position.lerpVectors(ps.points[idx], ps.points[idx + 1], frac);
        pktOrb.position.y += Math.sin(frac * Math.PI) * 0.42;
        pktOrb.rotation.y = elapsed * 3;
      } else {
        pktOrb.visible = false;
      }
      controls.update();
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      dynamicRootRef.current = null;
      controls.dispose();
      studio.dispose();
    };
  }, [dark]);

  // Synchronize 3D devices & cables cleanly into dynamicRoot without recreating renderer
  useEffect(() => {
    const root = dynamicRootRef.current;
    if (!root) return;

    while (root.children.length > 0) {
      const child = root.children[0];
      disposeObject3D(child);
      root.remove(child);
    }
    pickMeshesRef.current = [];

    const devMap = new Map(devices.map((d) => [d.id, d]));

    // Build devices
    devices.forEach((dev) => {
      const accent = KIND_ACCENTS[dev.kind];
      const model = buildHardwareDeviceMesh(dev.kind, accent.hex, dev.online);
      model.position.set(dev.x, 0, dev.z);
      root.add(model);

      // Selection ring on floor
      if (dev.id === selectedDeviceId) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.88, 1.04, 28),
          new THREE.MeshBasicMaterial({
            color: accent.hex,
            side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(dev.x, 0.03, dev.z);
        root.add(ring);
      }

      // Floating sprite label
      const sprite = createDeviceSprite(
        dev.label,
        dev.online ? dev.ip : 'OFFLINE',
        dev.online ? accent.css : '#EF4444'
      );
      sprite.position.set(dev.x, dev.kind === 'server' ? 2.0 : 1.55, dev.z);
      root.add(sprite);

      // Raycast proxy box
      const proxy = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.6, 1.5),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      proxy.position.set(dev.x, 0.8, dev.z);
      proxy.userData.deviceId = dev.id;
      root.add(proxy);
      pickMeshesRef.current.push(proxy);
    });

    // Build cables / wireless links
    links.forEach((lnk) => {
      const a = devMap.get(lnk.from);
      const b = devMap.get(lnk.to);
      if (!a || !b) return;
      const p1 = new THREE.Vector3(a.x, 0.22, a.z);
      const p2 = new THREE.Vector3(b.x, 0.22, b.z);
      const mid = new THREE.Vector3().lerpVectors(p1, p2, 0.5);
      mid.y = lnk.cable === 'wireless' ? 0.95 : 0.14;
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const isOnPath =
        activePathIds.includes(lnk.from) && activePathIds.includes(lnk.to);
      const col = !lnk.active
        ? 0x475569
        : isOnPath
          ? 0x34d399
          : CABLE_COLORS[lnk.cable];
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, isOnPath ? 0.055 : 0.036, 8, false),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: !lnk.active ? 0.05 : isOnPath ? 1.1 : 0.4,
          transparent: lnk.cable === 'wireless' || !lnk.active,
          opacity: !lnk.active ? 0.3 : lnk.cable === 'wireless' ? 0.6 : 0.92,
        })
      );
      root.add(tube);
    });
  }, [devices, links, selectedDeviceId, activePathIds]);

  return (
    <div className="relative w-full h-[460px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#EEF3F9] dark:bg-[#070B14]">
      <div ref={containerRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-3 left-3 rounded-lg bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
        3D Virtual Network Bench · Click any device to inspect/configure · Drag to orbit
      </div>
    </div>
  );
};
