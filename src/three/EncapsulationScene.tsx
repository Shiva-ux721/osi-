import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OSI_LAYERS } from '../data/osiLayers';
import {
  createBrushedMetalBumpTexture,
  createCarbonFiberTexture,
  createDeviceSprite,
  createFrontLabelTexture,
  createStudioScene,
} from './engine';
import {
  animateHardwareGroup,
  buildCoolingFan,
  createBeveledChassisGeometry,
} from './hardwareModels';

interface EncapsulationSceneProps {
  /** 0..14: 0..6 = Sender L7->L1, 7 = Wire Bits, 8..14 = Receiver L1->L7 */
  stepIndex: number;
  dark: boolean;
}

const _pktTarget = new THREE.Vector3();

export const EncapsulationScene: React.FC<EncapsulationSceneProps> = ({
  stepIndex,
  dark,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stepRef = useRef(stepIndex);
  stepRef.current = stepIndex;

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const studio = createStudioScene(mountEl, {
      dark,
      fov: 42,
      cameraPos: [0, 3.4, 11.8],
      groundY: -3.25,
      enableBloom: dark,
    });
    const { scene, camera, renderer, isSoftwareGl } = studio;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 6.5;
    controls.maxDistance = 18.5;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.target.set(0, 0.15, 0);

    const senderX = -3.5;
    const receiverX = 3.5;
    const layerY = (layerId: number) => (layerId - 4) * 0.78 + 0.1;

    const senderMats = new Map<number, THREE.MeshPhysicalMaterial>();
    const receiverMats = new Map<number, THREE.MeshPhysicalMaterial>();
    const senderBlades = new Map<number, THREE.Group>();
    const receiverBlades = new Map<number, THREE.Group>();

    const bumpTex = createBrushedMetalBumpTexture();
    const carbonTex = createCarbonFiberTexture();
    const bladeGeo = createBeveledChassisGeometry(2.44, 0.4, 1.58, 0.06, 0.02);

    const railMat = new THREE.MeshPhysicalMaterial({
      color: 0x7a8ea6,
      metalness: 0.92,
      roughness: 0.18,
    });
    const carbonMat = new THREE.MeshPhysicalMaterial({
      map: carbonTex,
      color: 0x334155,
      metalness: 0.48,
      roughness: 0.32,
      clearcoat: 0.72,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.94,
      roughness: 0.2,
    });

    // Build Computer A (Sender) and Computer B (Receiver) precision 7-blade rack towers
    [
      {
        x: senderX,
        title: 'Computer A (Sender)',
        sub: 'Encapsulation ↓',
        color: '#38BDF8',
        hex: 0x38bdf8,
        map: senderMats,
        blades: senderBlades,
      },
      {
        x: receiverX,
        title: 'Computer B (Receiver)',
        sub: 'Decapsulation ↑',
        color: '#34D399',
        hex: 0x34d399,
        map: receiverMats,
        blades: receiverBlades,
      },
    ].forEach((tower) => {
      const lbl = createDeviceSprite(tower.title, tower.sub, tower.color);
      lbl.position.set(tower.x, 3.72, 0);
      scene.add(lbl);

      // Machined pedestal plinth + carbon top crown canopy + spinning dual exhaust turbines
      const plinth = new THREE.Mesh(
        createBeveledChassisGeometry(2.84, 0.24, 1.94, 0.08, 0.025),
        new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.82, roughness: 0.28 })
      );
      plinth.position.set(tower.x, -3.12, 0);
      scene.add(plinth);

      const canopy = new THREE.Mesh(
        createBeveledChassisGeometry(2.76, 0.22, 1.88, 0.08, 0.025),
        carbonMat
      );
      canopy.position.set(tower.x, 2.98, 0);
      scene.add(canopy);

      [-0.65, 0.65].forEach((fx) => {
        const fan = buildCoolingFan(0.32, tower.hex, 'y');
        fan.position.set(tower.x + fx, 3.12, 0);
        scene.add(fan);
      });

      // 4 Vertical Corner Rack Columns + Rear Copper Power Busbars
      [
        [-1.28, -0.84],
        [1.28, -0.84],
        [-1.28, 0.84],
        [1.28, 0.84],
      ].forEach(([cx, cz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 6.08, 12), railMat);
        post.position.set(tower.x + cx, -0.06, cz);
        scene.add(post);
      });

      const backBus = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.8, 0.08), copperMat);
      backBus.position.set(tower.x, -0.06, -0.88);
      scene.add(backBus);

      OSI_LAYERS.forEach((layer) => {
        const bladeGroup = new THREE.Group();
        bladeGroup.position.set(tower.x, layerY(layer.id), 0);

        const mat = new THREE.MeshPhysicalMaterial({
          color: 0x151e30,
          emissive: layer.hexColor,
          emissiveIntensity: 0.18,
          metalness: 0.8,
          roughness: 0.26,
          bumpMap: bumpTex,
          bumpScale: 0.007,
          clearcoat: 0.42,
        });
        tower.map.set(layer.id, mat);

        const slab = new THREE.Mesh(bladeGeo, mat);
        slab.castShadow = true;
        slab.receiveShadow = true;
        bladeGroup.add(slab);

        const faceTex = createFrontLabelTexture(
          `L${layer.id}`,
          layer.shortName,
          layer.pdu,
          layer.color,
          renderer
        );
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(2.04, 0.3),
          new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.38, metalness: 0.25 })
        );
        face.position.set(0, 0, 0.795);
        bladeGroup.add(face);

        // Twin Front Stainless Pull Handles
        [-1.12, 1.12].forEach((hx) => {
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), railMat);
          handle.position.set(hx, 0, 0.86);
          bladeGroup.add(handle);
        });

        const edge = new THREE.Mesh(
          new THREE.BoxGeometry(2.26, 0.035, 0.035),
          new THREE.MeshStandardMaterial({
            color: layer.hexColor,
            emissive: layer.hexColor,
            emissiveIntensity: 0.85,
          })
        );
        edge.position.set(0, 0.18, 0.795);
        bladeGroup.add(edge);

        scene.add(bladeGroup);
        tower.blades.set(layer.id, bladeGroup);
      });
    });

    // Cutaway Optical Fiber + Armored Conduit Physical Link connecting Computer A L1 & Computer B L1
    const cableY = layerY(1);
    const cableLen = receiverX - senderX - 2.3;
    const cladding = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, cableLen, 18),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.34,
        roughness: 0.08,
        clearcoat: 1.0,
      })
    );
    cladding.rotation.z = Math.PI / 2;
    cladding.position.set(0, cableY, 0);
    scene.add(cladding);

    const laserCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, cableLen, 12),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.4,
      })
    );
    laserCore.rotation.z = Math.PI / 2;
    laserCore.position.set(0, cableY, 0);
    scene.add(laserCore);

    // Optical LC Transceiver Couplers at both ends of the physical link
    [-cableLen / 2, cableLen / 2].forEach((cx) => {
      const coupler = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 16), copperMat);
      coupler.rotation.z = Math.PI / 2;
      coupler.position.set(cx, cableY, 0);
      scene.add(coupler);
    });

    const wireLbl = createDeviceSprite('Physical Medium', '01001000 01000101...', '#22D3EE');
    wireLbl.position.set(0, cableY - 0.72, 0);
    scene.add(wireLbl);

    // Animated nested 3D PDU packet shell group
    const pduGroup = new THREE.Group();
    const coreData = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.36, 0.36),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.55,
      })
    );
    pduGroup.add(coreData);

    const shellSpecs = [
      { id: 'l6', size: 0.48, col: 0x818cf8 },
      { id: 'l5', size: 0.6, col: 0xa78bfa },
      { id: 'l4', size: 0.72, col: 0x34d399 },
      { id: 'l3', size: 0.84, col: 0xf59e0b },
      { id: 'l2', size: 0.96, col: 0xfb7185 },
    ];
    const shells = shellSpecs.map((sp) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(sp.size, sp.size, sp.size),
        new THREE.MeshStandardMaterial({
          color: sp.col,
          emissive: sp.col,
          emissiveIntensity: 0.8,
          transparent: true,
          opacity: 0.32,
          wireframe: false,
        })
      );
      pduGroup.add(m);
      return m;
    });

    pduGroup.position.set(senderX, layerY(7), 1.45);
    scene.add(pduGroup);

    // Bitstream photons pulsing along optical fiber at Step 7
    const bitPulses: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0x22d3ee : 0x34d399,
          emissive: i % 2 === 0 ? 0x22d3ee : 0x34d399,
          emissiveIntensity: 1.9,
        })
      );
      scene.add(b);
      bitPulses.push(b);
    }

    studio.startLoop((delta, elapsed) => {
      animateHardwareGroup(scene, elapsed, delta, 1);

      const step = stepRef.current; // 0..14
      let activeSide: 'sender' | 'wire' | 'receiver' = 'sender';
      let activeLayerId = 7;
      let shellCount = 0;

      if (step <= 6) {
        activeSide = 'sender';
        activeLayerId = 7 - step;
        shellCount = Math.min(step, 5);
        _pktTarget.set(senderX, layerY(activeLayerId), 1.58);
      } else if (step === 7) {
        activeSide = 'wire';
        activeLayerId = 1;
        shellCount = 5;
        _pktTarget.set(Math.sin(elapsed * 2.2) * 1.4, cableY + 0.38, 0.45);
      } else {
        activeSide = 'receiver';
        activeLayerId = step - 7;
        shellCount = Math.max(0, Math.min(7 - activeLayerId, 5));
        _pktTarget.set(receiverX, layerY(activeLayerId), 1.58);
      }

      // Highlight & mechanically slide forward the active layer blade on sender/receiver!
      OSI_LAYERS.forEach((layer) => {
        const sMat = senderMats.get(layer.id)!;
        const rMat = receiverMats.get(layer.id)!;
        const sBlade = senderBlades.get(layer.id)!;
        const rBlade = receiverBlades.get(layer.id)!;

        const sHot = activeSide === 'sender' && layer.id === activeLayerId;
        const rHot = activeSide === 'receiver' && layer.id === activeLayerId;

        sMat.emissiveIntensity = THREE.MathUtils.damp(
          sMat.emissiveIntensity,
          sHot ? 1.45 : 0.16,
          7,
          delta
        );
        rMat.emissiveIntensity = THREE.MathUtils.damp(
          rMat.emissiveIntensity,
          rHot ? 1.45 : 0.16,
          7,
          delta
        );
        sBlade.position.z = THREE.MathUtils.damp(sBlade.position.z, sHot ? 0.34 : 0, 7, delta);
        rBlade.position.z = THREE.MathUtils.damp(rBlade.position.z, rHot ? 0.34 : 0, 7, delta);
      });

      pduGroup.position.x = THREE.MathUtils.damp(pduGroup.position.x, _pktTarget.x, 6, delta);
      pduGroup.position.y = THREE.MathUtils.damp(pduGroup.position.y, _pktTarget.y, 6, delta);
      pduGroup.position.z = THREE.MathUtils.damp(pduGroup.position.z, _pktTarget.z, 6, delta);
      pduGroup.rotation.y += delta * 1.15;
      pduGroup.visible = activeSide !== 'wire';

      shells.forEach((sh, idx) => {
        sh.visible = idx < shellCount;
      });

      bitPulses.forEach((b, idx) => {
        b.visible = activeSide === 'wire' || step === 6 || step === 8;
        const t = (elapsed * 0.78 + idx / bitPulses.length) % 1;
        b.position.set(THREE.MathUtils.lerp(senderX + 1.15, receiverX - 1.15, t), cableY, 0);
      });

      controls.update();
    });

    return () => {
      controls.dispose();
      studio.dispose();
    };
  }, [dark]);

  return (
    <div className="relative w-full h-[380px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#E8EFF8] dark:bg-[#050912]">
      <div ref={containerRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300">
        3D Encapsulation &amp; Decapsulation Stage · Drag to inspect both mainframes
      </div>
    </div>
  );
};
