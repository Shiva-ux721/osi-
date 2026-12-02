import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OSI_LAYERS } from '../data/osiLayers';
import { TCPIP_LAYERS } from '../data/tcpIpComparison';
import {
  createDeviceSprite,
  createFrontLabelTexture,
  createStudioScene,
} from './engine';

interface ComparisonSceneProps {
  selectedTcpIpId: number;
  onSelectTcpIp: (id: number) => void;
  onSelectOsi: (id: number) => void;
  dark: boolean;
}

export const ComparisonScene: React.FC<ComparisonSceneProps> = ({
  selectedTcpIpId,
  onSelectTcpIp,
  onSelectOsi,
  dark,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef(selectedTcpIpId);
  selectedRef.current = selectedTcpIpId;

  const cbRef = useRef({ onSelectTcpIp, onSelectOsi });
  cbRef.current = { onSelectTcpIp, onSelectOsi };

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const studio = createStudioScene(mountEl, {
      dark,
      fov: 42,
      cameraPos: [0, 2.8, 11.4],
      groundY: -3.2,
    });
    const { scene, camera, renderer, isSoftwareGl } = studio;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 6.5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.2, 0);

    const osiX = -2.8;
    const tcpX = 2.8;
    const osiY = (id: number) => (id - 4) * 0.78 + 0.2;

    const osiTitle = createDeviceSprite('OSI Model', '7 Conceptual Layers', '#38BDF8');
    osiTitle.position.set(osiX, 3.45, 0);
    scene.add(osiTitle);

    const tcpTitle = createDeviceSprite('TCP/IP Model', '4 Practical Layers', '#34D399');
    tcpTitle.position.set(tcpX, 3.45, 0);
    scene.add(tcpTitle);

    const osiMats = new Map<number, THREE.MeshStandardMaterial>();
    const tcpMats = new Map<number, THREE.MeshStandardMaterial>();
    const bridgeMats = new Map<number, THREE.MeshStandardMaterial[]>();
    const pickables: THREE.Mesh[] = [];

    // 7 OSI Slabs (Left)
    OSI_LAYERS.forEach((layer) => {
      const frontTex = createFrontLabelTexture(
        `L${layer.id}`,
        layer.shortName,
        layer.pdu,
        layer.color,
        renderer
      );
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x162033,
        emissive: layer.hexColor,
        emissiveIntensity: 0.2,
        metalness: 0.65,
        roughness: 0.3,
      });
      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        emissive: layer.hexColor,
        emissiveIntensity: 0.12,
        roughness: 0.45,
      });
      osiMats.set(layer.id, baseMat);

      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 0.56, 1.5),
        [baseMat, baseMat, baseMat, baseMat, frontMat, baseMat]
      );
      slab.position.set(osiX, osiY(layer.id), 0);
      slab.userData = { model: 'osi', id: layer.id };
      scene.add(slab);
      pickables.push(slab);
    });

    // 4 TCP/IP Slabs (Right) sized proportionally to their mapped OSI layers
    const tcpSpecs: Record<number, { y: number; h: number }> = {
      4: { y: osiY(6), h: 2.12 }, // spans L7, L6, L5
      3: { y: osiY(4), h: 0.62 }, // spans L4
      2: { y: osiY(3), h: 0.62 }, // spans L3
      1: { y: (osiY(2) + osiY(1)) / 2, h: 1.36 }, // spans L2, L1
    };

    TCPIP_LAYERS.forEach((tl) => {
      const spec = tcpSpecs[tl.id];
      const frontTex = createFrontLabelTexture(
        `T${tl.id}`,
        tl.shortName,
        `Maps OSI L${tl.mappedOsiLayers.join(', L')}`,
        tl.color,
        renderer
      );
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x162033,
        emissive: tl.hexColor,
        emissiveIntensity: 0.25,
        metalness: 0.65,
        roughness: 0.3,
      });
      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        emissive: tl.hexColor,
        emissiveIntensity: 0.14,
        roughness: 0.45,
      });
      tcpMats.set(tl.id, baseMat);

      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, spec.h, 1.5),
        [baseMat, baseMat, baseMat, baseMat, frontMat, baseMat]
      );
      slab.position.set(tcpX, spec.y, 0);
      slab.userData = { model: 'tcpip', id: tl.id };
      scene.add(slab);
      pickables.push(slab);

      // Curved luminous 3D mapping bridges between OSI and TCP/IP
      const matsForGroup: THREE.MeshStandardMaterial[] = [];
      tl.mappedOsiLayers.forEach((osiId) => {
        const p1 = new THREE.Vector3(osiX + 1.38, osiY(osiId), 0);
        const p2 = new THREE.Vector3(tcpX - 1.38, spec.y, 0);
        const mid = new THREE.Vector3(0, (p1.y + p2.y) / 2, 0.32);
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const bMat = new THREE.MeshStandardMaterial({
          color: tl.hexColor,
          emissive: tl.hexColor,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.35,
        });
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.045, 8, false), bMat);
        scene.add(tube);
        matsForGroup.push(bMat);
      });
      bridgeMats.set(tl.id, matsForGroup);
    });

    // Click picking on either 3D stack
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
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        const { model, id } = hits[0].object.userData;
        if (model === 'tcpip') {
          cbRef.current.onSelectTcpIp(id);
        } else if (model === 'osi') {
          cbRef.current.onSelectOsi(id);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    studio.startLoop((delta) => {
      const selTcp = selectedRef.current;
      const activeTcp = TCPIP_LAYERS.find((t) => t.id === selTcp) || TCPIP_LAYERS[0];

      OSI_LAYERS.forEach((l) => {
        const mat = osiMats.get(l.id)!;
        const mapped = activeTcp.mappedOsiLayers.includes(l.id);
        mat.emissiveIntensity = THREE.MathUtils.damp(
          mat.emissiveIntensity,
          mapped ? 1.25 : 0.14,
          7,
          delta
        );
      });

      TCPIP_LAYERS.forEach((tl) => {
        const mat = tcpMats.get(tl.id)!;
        const isSel = tl.id === selTcp;
        mat.emissiveIntensity = THREE.MathUtils.damp(
          mat.emissiveIntensity,
          isSel ? 1.3 : 0.16,
          7,
          delta
        );
        const bMats = bridgeMats.get(tl.id) || [];
        bMats.forEach((bm) => {
          bm.opacity = THREE.MathUtils.damp(bm.opacity, isSel ? 0.95 : 0.18, 7, delta);
          bm.emissiveIntensity = THREE.MathUtils.damp(
            bm.emissiveIntensity,
            isSel ? 1.5 : 0.15,
            7,
            delta
          );
        });
      });

      controls.update();
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      studio.dispose();
    };
  }, [dark]);

  return (
    <div className="relative w-full h-[380px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#EEF3F9] dark:bg-[#070B14]">
      <div ref={containerRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300">
        Interactive 3D OSI vs TCP/IP Comparison · Click any layer on either tower
      </div>
    </div>
  );
};
