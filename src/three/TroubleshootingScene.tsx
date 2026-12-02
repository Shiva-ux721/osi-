import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TroubleshootingScenario } from '../types/osi';
import { createDeviceSprite, createStudioScene } from './engine';
import { animateHardwareGroup, buildHardwareDeviceMesh } from './hardwareModels';

interface TroubleshootingSceneProps {
  faultType: TroubleshootingScenario['visualFaultType'];
  isFixed: boolean;
  dark: boolean;
}

export const TroubleshootingScene: React.FC<TroubleshootingSceneProps> = ({
  faultType,
  isFixed,
  dark,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ faultType, isFixed });
  stateRef.current = { faultType, isFixed };

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const studio = createStudioScene(mountEl, {
      dark,
      fov: 42,
      cameraPos: [0, 4.2, 9.6],
      groundY: -1.1,
    });
    const { scene, camera, renderer, isSoftwareGl } = studio;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 5.5;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0.1, 0);

    const pClient = new THREE.Vector3(-4.0, -1.1, 0);
    const pSwitch = new THREE.Vector3(-1.3, -1.1, 0);
    const pRouter = new THREE.Vector3(1.4, -1.1, 0);
    const pServer = new THREE.Vector3(4.1, -1.1, 0);

    const client = buildHardwareDeviceMesh(
      faultType === 'wifi_interference' ? 'laptop' : 'desktop',
      0x38bdf8,
      true
    );
    client.position.copy(pClient);
    scene.add(client);

    const sw = buildHardwareDeviceMesh(
      faultType === 'wifi_interference' ? 'wap' : 'switch',
      0xfb7185,
      true
    );
    sw.position.copy(pSwitch);
    scene.add(sw);

    const router = buildHardwareDeviceMesh(
      'router',
      0xf59e0b,
      isFixed || faultType !== 'router_down'
    );
    router.position.copy(pRouter);
    scene.add(router);

    const server = buildHardwareDeviceMesh('server', 0x34d399, true);
    server.position.copy(pServer);
    scene.add(server);

    const labels: [THREE.Vector3, string, string, string][] = [
      [pClient, 'Client PC', '192.168.10.15', '#38BDF8'],
      [pSwitch, faultType === 'wifi_interference' ? 'WAP-01' : 'Switch SW-01', 'Layer 2', '#FB7185'],
      [pRouter, 'Router R1', '192.168.10.1', '#F59E0B'],
      [pServer, 'App / DNS Server', '10.20.0.10', '#34D399'],
    ];
    labels.forEach(([pos, title, sub, col]) => {
      const sp = createDeviceSprite(title, sub, col);
      sp.position.set(pos.x, 0.72, pos.z);
      scene.add(sp);
    });

    const makeLink = (a: THREE.Vector3, b: THREE.Vector3) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
      });
      const curve = new THREE.LineCurve3(
        new THREE.Vector3(a.x, -0.82, a.z),
        new THREE.Vector3(b.x, -0.82, b.z)
      );
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.045, 8, false), mat);
      scene.add(mesh);
      return { mesh, mat };
    };

    const l1 = makeLink(pClient, pSwitch);
    const l2 = makeLink(pSwitch, pRouter);
    const l3 = makeLink(pRouter, pServer);

    // Fault warning beacon ring
    const faultRingMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.9,
    });
    const faultRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.05, 10, 24), faultRingMat);
    faultRing.rotation.x = Math.PI / 2;
    scene.add(faultRing);

    // Animated probe packet
    const probeMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 1.6,
    });
    const probe = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), probeMat);
    scene.add(probe);

    const hops = [
      new THREE.Vector3(pClient.x, -0.45, 0),
      new THREE.Vector3(pSwitch.x, -0.45, 0),
      new THREE.Vector3(pRouter.x, -0.45, 0),
      new THREE.Vector3(pServer.x, -0.45, 0),
    ];

    studio.startLoop((delta, elapsed) => {
      animateHardwareGroup(scene, elapsed, delta);
      const { faultType: ft, isFixed: fixed } = stateRef.current;

      // Determine where fault visually manifests
      let failFraction = 1.0;
      let faultX = 0;
      if (!fixed) {
        if (ft === 'cable_cut' || ft === 'wifi_interference' || ft === 'multi_fault') {
          failFraction = 0.16;
          faultX = (pClient.x + pSwitch.x) / 2;
        } else if (ft === 'mac_conflict') {
          failFraction = 0.34;
          faultX = pSwitch.x;
        } else if (ft === 'wrong_ip' || ft === 'router_down' || ft === 'wrong_port') {
          failFraction = 0.66;
          faultX = pRouter.x;
        } else {
          failFraction = 0.92;
          faultX = pServer.x;
        }
      }

      faultRing.visible = !fixed;
      faultRing.position.set(faultX, -0.65 + Math.sin(elapsed * 4) * 0.12, 0);
      faultRing.scale.setScalar(1 + Math.sin(elapsed * 5) * 0.12);

      // Update cable color
      l1.mat.color.setHex(!fixed && (ft === 'cable_cut' || ft === 'wifi_interference') ? 0xef4444 : fixed ? 0x34d399 : 0x38bdf8);
      l1.mat.emissive.copy(l1.mat.color);
      l2.mat.color.setHex(!fixed && ft === 'mac_conflict' ? 0xef4444 : fixed ? 0x34d399 : 0x38bdf8);
      l2.mat.emissive.copy(l2.mat.color);
      l3.mat.color.setHex(!fixed && (ft === 'router_down' || ft === 'wrong_port') ? 0xef4444 : fixed ? 0x34d399 : 0x38bdf8);
      l3.mat.emissive.copy(l3.mat.color);

      const speed = !fixed && ft === 'high_latency' ? 0.12 : 0.42;
      const rawT = (elapsed * speed) % 1;
      const clamped = Math.min(rawT, failFraction);
      const scaled = clamped * 3;
      const idx = Math.min(Math.floor(scaled), 2);
      const frac = scaled - idx;
      probe.position.lerpVectors(hops[idx], hops[idx + 1], frac);
      probe.rotation.y = elapsed * 3;

      const blockedNow = !fixed && rawT >= failFraction - 0.02;
      probeMat.color.setHex(blockedNow ? 0xef4444 : 0x34d399);
      probeMat.emissive.setHex(blockedNow ? 0xef4444 : 0x34d399);
      if (blockedNow && (ft === 'packet_loss' || ft === 'tcp_fail')) {
        probe.position.y = -0.45 - ((rawT - failFraction) * 3);
      }

      controls.update();
    });

    return () => {
      controls.dispose();
      studio.dispose();
    };
  }, [faultType, isFixed, dark]);

  return (
    <div className="relative w-full h-[300px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#EEF3F9] dark:bg-[#070B14]">
      <div ref={containerRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200">
        {isFixed ? 'Status: Repaired — Healthy End-to-End Flow' : 'Status: Fault Active — Inspect Diagnostics Below'}
      </div>
    </div>
  );
};
