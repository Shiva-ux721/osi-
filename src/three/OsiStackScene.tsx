import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Layers,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RefreshCw,
  Eye,
  Flame,
  Cpu,
  Gauge,
} from 'lucide-react';
import { OSI_LAYERS } from '../data/osiLayers';
import {
  createBrushedMetalBumpTexture,
  createCarbonFiberTexture,
  createCircuitPlateTexture,
  createFrontLabelTexture,
  createLiveTelemetryConsole,
  createMonitorScreenTexture,
  createStudioScene,
} from './engine';
import {
  animateHardwareGroup,
  buildCoolingFan,
  createBeveledChassisGeometry,
} from './hardwareModels';

interface OsiStackSceneProps {
  selectedLayer: number;
  onSelectLayer: (layerId: number) => void;
  dark: boolean;
  compact?: boolean;
}

type CameraPreset = 'iso' | 'front' | 'top' | 'focus';
type InspectionMode = 'alloy' | 'cutaway' | 'thermal';

const _targetVec = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _tmpColor = new THREE.Color();

/** Helper to generate a mathematical helical copper twisted-pair curve */
function buildHelixTube(
  length: number,
  radius: number,
  turns: number,
  phase: number,
  tubeRadius: number,
  color: number
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const segs = 48;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = (t - 0.5) * length;
    const ang = t * Math.PI * 2 * turns + phase;
    pts.push(new THREE.Vector3(x, Math.sin(ang) * radius, Math.cos(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 52, tubeRadius, 8, false),
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.88,
      roughness: 0.24,
    })
  );
}

export const OsiStackScene: React.FC<OsiStackSceneProps> = ({
  selectedLayer,
  onSelectLayer,
  dark,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [exploded, setExploded] = useState(compact ? 48 : 62);
  const [autoRotate, setAutoRotate] = useState(compact);
  const [animateFlow, setAnimateFlow] = useState(true);
  const [inspectionMode, setInspectionMode] = useState<InspectionMode>('alloy');
  const [clockSpeed, setClockSpeed] = useState<number>(1);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null);

  const stateRef = useRef({
    selectedLayer,
    exploded,
    autoRotate,
    animateFlow,
    inspectionMode,
    clockSpeed,
    hoveredLayer: null as number | null,
    cameraPreset: null as CameraPreset | null,
    zoomDelta: 0,
    resetRequested: false,
  });

  stateRef.current.selectedLayer = selectedLayer;
  stateRef.current.exploded = exploded;
  stateRef.current.autoRotate = autoRotate;
  stateRef.current.animateFlow = animateFlow;
  stateRef.current.inspectionMode = inspectionMode;
  stateRef.current.clockSpeed = clockSpeed;

  const onSelectRef = useRef(onSelectLayer);
  onSelectRef.current = onSelectLayer;

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const studio = createStudioScene(mountEl, {
      dark,
      fov: compact ? 42 : 40,
      cameraPos: compact ? [6.8, 4.1, 8.2] : [7.8, 4.7, 9.6],
      groundY: -4.25,
      enableBloom: dark,
    });
    const { scene, camera, renderer, isSoftwareGl } = studio;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 0.35, 0);

    controls.addEventListener('start', () => {
      stateRef.current.cameraPreset = null;
    });

    const brushedBump = createBrushedMetalBumpTexture();
    const carbonTex = createCarbonFiberTexture();

    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      metalness: 0.9,
      roughness: 0.22,
      bumpMap: brushedBump,
      bumpScale: 0.008,
      clearcoat: 0.38,
    });

    const carbonMat = new THREE.MeshPhysicalMaterial({
      map: carbonTex,
      color: 0x334155,
      metalness: 0.48,
      roughness: 0.32,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
    });

    const gunmetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x131c2e,
      metalness: 0.8,
      roughness: 0.28,
      bumpMap: brushedBump,
      bumpScale: 0.007,
      clearcoat: 0.32,
    });

    const brushedSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.28,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.94,
      roughness: 0.2,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.96,
      roughness: 0.15,
    });

    // =========================================================================
    // 1. HEAVY-DUTY MACHINED PEDESTAL BASE + FLOOR TRUNK CONDUITS
    // =========================================================================
    const pedestal = new THREE.Mesh(
      createBeveledChassisGeometry(5.1, 0.32, 3.76, 0.16, 0.045),
      gunmetalMat
    );
    pedestal.position.y = -4.08;
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    scene.add(pedestal);

    const pedestalDeck = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.04, 3.32), carbonMat);
    pedestalDeck.position.y = -3.91;
    scene.add(pedestalDeck);

    // Dual front PSU status bars on pedestal base
    [-1.4, 1.4].forEach((px) => {
      const pwrStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.055, 0.04),
        new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          emissive: 0x22c55e,
          emissiveIntensity: 1.4,
        })
      );
      pwrStrip.position.set(px, -4.06, 1.88);
      scene.add(pwrStrip);
    });

    // Heavy-duty braided power & fiber trunk conduits snaking out of rear base onto lab floor
    [-1.25, -0.42, 0.42, 1.25].forEach((cx, idx) => {
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx, -4.02, -1.82),
        new THREE.Vector3(cx * 1.15, -4.18, -2.8),
        new THREE.Vector3(cx * 1.55, -4.2, -4.2),
        new THREE.Vector3(cx * 1.85, -4.2, -5.8),
      ]);
      const isFiber = idx === 1 || idx === 2;
      const trunk = new THREE.Mesh(
        new THREE.TubeGeometry(trunkCurve, 24, isFiber ? 0.06 : 0.095, 10, false),
        isFiber
          ? new THREE.MeshStandardMaterial({
              color: 0x0ea5e9,
              emissive: 0x0284c7,
              emissiveIntensity: 0.6,
              metalness: 0.3,
              roughness: 0.35,
            })
          : gunmetalMat
      );
      trunk.castShadow = true;
      scene.add(trunk);
    });

    // =========================================================================
    // 2. 4 PRECISION TELESCOPIC LINEAR-RAIL COLUMNS + BRASS BALL-SCREW ACTUATORS
    // =========================================================================
    const colOffsets: [number, number][] = [
      [-2.2, -1.52],
      [2.2, -1.52],
      [-2.2, 1.52],
      [2.2, 1.52],
    ];
    const rackColumns: THREE.Mesh[] = [];
    const leadScrews: THREE.Mesh[] = [];

    colOffsets.forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 16), titaniumMat);
      col.position.set(cx, 0, cz);
      col.castShadow = true;
      scene.add(col);
      rackColumns.push(col);

      // Parallel precision brass ball-screw actuator shaft beside each corner column
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1, 12), goldMat);
      screw.position.set(cx + (cx > 0 ? -0.14 : 0.14), 0, cz);
      scene.add(screw);
      leadScrews.push(screw);

      // Machined base leveling pad & flange collar
      const flange = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.16, 16),
        brushedSteelMat
      );
      flange.position.set(cx, -3.88, cz);
      scene.add(flange);
    });

    // Rear Vertical Optical Backplane Spine & Twin Copper Power Busbars
    const backplaneSpine = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, 0.12), carbonMat);
    backplaneSpine.position.set(0, 0, -1.58);
    scene.add(backplaneSpine);

    const rearBusbars: THREE.Mesh[] = [];
    [-0.4, 0.4].forEach((bx) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.08), copperMat);
      bar.position.set(bx, 0, -1.52);
      scene.add(bar);
      rearBusbars.push(bar);
    });

    // =========================================================================
    // 3. ARTICULATED TOP CROWN TELEMETRY CANOPY (RISES WITH STACK!)
    // =========================================================================
    const crownGroup = new THREE.Group();
    const crownBody = new THREE.Mesh(
      createBeveledChassisGeometry(4.92, 0.42, 3.46, 0.12, 0.035),
      gunmetalMat
    );
    crownBody.castShadow = true;
    crownGroup.add(crownBody);

    const crownCarbon = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.04, 3.04), carbonMat);
    crownCarbon.position.y = 0.22;
    crownGroup.add(crownCarbon);

    // Dual top industrial turbine exhaust shrouds mounted on crown canopy
    [-1.15, 1.15].forEach((fx) => {
      const topTurbine = buildCoolingFan(0.56, 0x38bdf8, 'y');
      topTurbine.position.set(fx, 0.26, 0);
      crownGroup.add(topTurbine);
    });

    // Live Animated Front Diagnostic OLED Oscilloscope Console on Crown Canopy
    const liveConsole = createLiveTelemetryConsole();
    const consoleScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.45, 0.54),
      new THREE.MeshStandardMaterial({
        map: liveConsole.texture,
        emissiveMap: liveConsole.texture,
        emissive: 0xffffff,
        emissiveIntensity: 1.05,
        roughness: 0.12,
      })
    );
    consoleScreen.position.set(0, 0.02, 1.745);
    crownGroup.add(consoleScreen);

    // Angled metal console visor hood
    const visor = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.04, 0.24), brushedSteelMat);
    visor.position.set(0, 0.3, 1.78);
    visor.rotation.x = 0.18;
    crownGroup.add(visor);

    scene.add(crownGroup);

    // =========================================================================
    // 4. BUILD ALL 7 PRECISION OSI RACK-BLADE HARDWARE MODULES
    // =========================================================================
    const layerGroups = new Map<number, THREE.Group>();
    const layerAccentMats = new Map<number, THREE.MeshStandardMaterial>();
    const layerShellMats = new Map<number, THREE.MeshPhysicalMaterial>();
    const layerCoreMats = new Map<number, THREE.MeshStandardMaterial>();
    const layerDrawerRails = new Map<number, THREE.Mesh[]>();
    const pickProxies: THREE.Mesh[] = [];
    const movingBlocks: { mesh: THREE.Mesh; offset: number; zLane: number }[] = [];
    const sessionPulses: { mesh: THREE.Mesh; dir: number; offset: number }[] = [];
    const l3HopPackets: { mesh: THREE.Mesh; angle: number; offset: number }[] = [];
    const l1WaveNodes: THREE.Mesh[] = [];

    const slabW = 4.08;
    const slabD = 2.86;
    const slabH = 0.44;
    const bladeGeo = createBeveledChassisGeometry(slabW, slabH, slabD, 0.08, 0.025);

    OSI_LAYERS.forEach((layer) => {
      const group = new THREE.Group();
      group.userData.layerId = layer.id;

      const circuitTex = createCircuitPlateTexture(
        layer.color,
        layer.id,
        layer.shortName,
        renderer
      );
      const frontTex = createFrontLabelTexture(
        `L${layer.id}`,
        layer.shortName,
        layer.pdu,
        layer.color,
        renderer
      );

      // Chamfered CNC-machined Blade Housing (supports Alloy, Cutaway & Thermal modes!)
      const shellMat = new THREE.MeshPhysicalMaterial({
        color: 0x141d2f,
        emissive: 0x000000,
        emissiveIntensity: 0,
        metalness: 0.8,
        roughness: 0.26,
        bumpMap: brushedBump,
        bumpScale: 0.008,
        clearcoat: 0.45,
        clearcoatRoughness: 0.2,
        transparent: false,
        opacity: 1,
      });
      layerShellMats.set(layer.id, shellMat);

      const bladeShell = new THREE.Mesh(bladeGeo, shellMat);
      bladeShell.castShadow = true;
      bladeShell.receiveShadow = true;
      group.add(bladeShell);

      // Etched High-DPI PCB Substrate Deck
      const pcbPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(slabW - 0.26, slabD - 0.26),
        new THREE.MeshStandardMaterial({
          map: circuitTex,
          metalness: 0.45,
          roughness: 0.36,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
      );
      pcbPlate.rotation.x = -Math.PI / 2;
      pcbPlate.position.y = slabH / 2 + 0.004;
      group.add(pcbPlate);

      // Internal NPU Silicon Core + Copper Heatpipes + DIMMs (glow hot in Thermal mode!)
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: layer.hexColor,
        emissiveIntensity: 0.25,
        metalness: 0.85,
        roughness: 0.22,
      });
      layerCoreMats.set(layer.id, coreMat);

      const deckY = slabH / 2 + 0.01;
      // Twin copper thermal heatpipes flanking rear PCB corners
      [-1.56, 1.56].forEach((hx) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.65, 8), copperMat);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(hx, deckY + 0.04, -0.35);
        group.add(pipe);
      });

      // Micro BGA NPU Processor Chip + 4 Gold DIMM sticks on rear-left corner
      const npuDie = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.46), coreMat);
      npuDie.position.set(-1.55, deckY + 0.05, -0.88);
      group.add(npuDie);

      for (let d = 0; d < 3; d++) {
        const ram = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.48), goldMat);
        ram.position.set(1.42 + d * 0.08, deckY + 0.08, -0.88);
        group.add(ram);
      }

      // High-DPI Front Rack Faceplate
      const frontPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(slabW - 0.56, slabH - 0.08),
        new THREE.MeshStandardMaterial({
          map: frontTex,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      frontPlate.position.set(0, 0, slabD / 2 + 0.005);
      group.add(frontPlate);

      // Machined Front Stainless-Steel Pull Handles (Left & Right U-Bars)
      [-slabW / 2 + 0.14, slabW / 2 - 0.14].forEach((hx) => {
        const handleBar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.28, 10),
          brushedSteelMat
        );
        handleBar.position.set(hx, 0, slabD / 2 + 0.12);
        group.add(handleBar);
        [-0.12, 0.12].forEach((hy) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.14), brushedSteelMat);
          post.position.set(hx, hy, slabD / 2 + 0.06);
          group.add(post);
        });
      });

      // Telescoping Stainless-Steel Hot-Swap Drawer Slide Rails (extend behind blade when selected!)
      const rails: THREE.Mesh[] = [];
      [-slabW / 2 - 0.04, slabW / 2 + 0.04].forEach((rx) => {
        const slideRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 1.0), brushedSteelMat);
        slideRail.position.set(rx, -0.04, -slabD / 2);
        group.add(slideRail);
        rails.push(slideRail);
      });
      layerDrawerRails.set(layer.id, rails);

      // Luminous Perimeter Bus Accent Trim
      const accentMat = new THREE.MeshStandardMaterial({
        color: layer.hexColor,
        emissive: layer.hexColor,
        emissiveIntensity: 0.8,
        metalness: 0.3,
        roughness: 0.2,
      });
      layerAccentMats.set(layer.id, accentMat);

      const frontGlowBar = new THREE.Mesh(new THREE.BoxGeometry(slabW - 0.4, 0.032, 0.032), accentMat);
      frontGlowBar.position.set(0, slabH / 2 - 0.014, slabD / 2 + 0.01);
      group.add(frontGlowBar);

      // Twin Side Micro-Cooling Turbines on left & right flanks
      const flankFanR = buildCoolingFan(0.145, layer.hexColor, 'x');
      flankFanR.position.set(slabW / 2 + 0.015, 0, 0.35);
      group.add(flankFanR);

      const flankFanL = buildCoolingFan(0.145, layer.hexColor, 'x');
      flankFanL.position.set(-slabW / 2 - 0.015, 0, 0.35);
      group.add(flankFanL);

      // Gold Backplane Edge Connector Pins on rear edge
      for (let pin = -4; pin <= 4; pin++) {
        const contact = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.07), goldMat);
        contact.position.set(pin * 0.34, -0.02, -slabD / 2 - 0.02);
        group.add(contact);
      }

      // =========================================================================
      // LAYER-SPECIFIC ADVANCED 3D SCIENTIFIC INSTRUMENT ASSEMBLIES
      // =========================================================================
      if (layer.id === 7) {
        // L7 APPLICATION: Dual-Screen NOC Terminal + Blade Server + Orbiting DNS Globe
        const monScreenTex = createMonitorScreenTexture(layer.color, 'desktop');
        const monBody = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.58, 0.06), gunmetalMat);
        monBody.position.set(-1.05, deckY + 0.34, -0.1);
        group.add(monBody);
        const monFace = new THREE.Mesh(
          new THREE.PlaneGeometry(1.02, 0.48),
          new THREE.MeshStandardMaterial({
            map: monScreenTex,
            emissiveMap: monScreenTex,
            emissive: 0xffffff,
            emissiveIntensity: 0.9,
          })
        );
        monFace.position.set(-1.05, deckY + 0.34, -0.065);
        group.add(monFace);
        const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), brushedSteelMat);
        monStand.position.set(-1.05, deckY + 0.07, -0.1);
        group.add(monStand);

        const srv = new THREE.Mesh(createBeveledChassisGeometry(0.7, 0.64, 0.64, 0.04, 0.015), gunmetalMat);
        srv.position.set(1.08, deckY + 0.32, -0.1);
        group.add(srv);
        for (let l = 0; l < 4; l++) {
          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.035, 0.02),
            new THREE.MeshStandardMaterial({
              color: l % 2 === 0 ? 0x34d399 : layer.hexColor,
              emissive: l % 2 === 0 ? 0x34d399 : layer.hexColor,
              emissiveIntensity: 1.7,
            })
          );
          led.position.set(1.24, deckY + 0.16 + l * 0.12, 0.23);
          led.userData.blinkPhase = l * 1.4;
          led.userData.blinkSpeed = 8;
          group.add(led);
        }

        const globe = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.26, 1),
          new THREE.MeshStandardMaterial({
            color: layer.hexColor,
            emissive: layer.hexColor,
            emissiveIntensity: 1.15,
            wireframe: true,
          })
        );
        globe.position.set(0.05, deckY + 0.34, -0.08);
        globe.userData.spin = true;
        group.add(globe);

        const dnsRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 8, 28), accentMat);
        dnsRing.position.set(0.05, deckY + 0.34, -0.08);
        dnsRing.rotation.x = Math.PI / 2.6;
        dnsRing.userData.spinReverse = true;
        group.add(dnsRing);
      } else if (layer.id === 6) {
        // L6 PRESENTATION: Refractive Optical Encryption Chamber + Dual Collimated Laser Diodes + HSM Cards
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: layer.hexColor,
          metalness: 0.08,
          roughness: 0.05,
          transmission: isSoftwareGl ? 0 : 0.88,
          transparent: true,
          opacity: isSoftwareGl ? 0.55 : 1,
          ior: 1.7,
          thickness: 0.85,
          clearcoat: 1.0,
        });
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glassMat);
        crystal.position.set(0, deckY + 0.36, 0);
        crystal.userData.spin = true;
        group.add(crystal);

        const outerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.036, 12, 32), brushedSteelMat);
        outerGimbal.position.set(0, deckY + 0.36, 0);
        outerGimbal.rotation.x = Math.PI / 3;
        outerGimbal.userData.spin = true;
        group.add(outerGimbal);

        const innerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.025, 10, 28), goldMat);
        innerGimbal.position.set(0, deckY + 0.36, 0);
        innerGimbal.rotation.y = Math.PI / 4;
        innerGimbal.userData.spinReverse = true;
        group.add(innerGimbal);

        // Twin Collimated Laser Beam Pipes firing through the prism
        const laserBeam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 2.35, 10),
          new THREE.MeshStandardMaterial({
            color: layer.hexColor,
            emissive: layer.hexColor,
            emissiveIntensity: 1.9,
          })
        );
        laserBeam.rotation.z = Math.PI / 2;
        laserBeam.position.set(0, deckY + 0.36, 0);
        group.add(laserBeam);

        // Twin Hardware Security Module (HSM) Finned Crypto Cards with Laser Emitters
        [-1.25, 1.25].forEach((ax) => {
          const chip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.62), coreMat);
          chip.position.set(ax, deckY + 0.08, 0);
          group.add(chip);
          for (let f = -2; f <= 2; f++) {
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.032), brushedSteelMat);
            fin.position.set(ax, deckY + 0.18, f * 0.11);
            group.add(fin);
          }
          const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 12), goldMat);
          emitter.rotation.z = Math.PI / 2;
          emitter.position.set(ax > 0 ? ax - 0.18 : ax + 0.18, deckY + 0.36, 0);
          group.add(emitter);
        });
      } else if (layer.id === 5) {
        // L5 SESSION: Phased-Array Session Transceivers + Waveguide Tunnel + Reciprocating Handshake Pulses
        [-1.34, 1.34].forEach((px) => {
          const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.46, 12), gunmetalMat);
          pylon.position.set(px, deckY + 0.23, 0);
          group.add(pylon);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.055, 12), accentMat);
          cap.position.set(px, deckY + 0.47, 0);
          group.add(cap);
        });
        const tunnel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 2.38, 18),
          new THREE.MeshPhysicalMaterial({
            color: layer.hexColor,
            emissive: layer.hexColor,
            emissiveIntensity: 0.45,
            transparent: true,
            opacity: 0.32,
            roughness: 0.08,
          })
        );
        tunnel.rotation.z = Math.PI / 2;
        tunnel.position.set(0, deckY + 0.26, 0);
        group.add(tunnel);

        for (let r = -2; r <= 2; r++) {
          const cp = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 24), goldMat);
          cp.position.set(r * 0.45, deckY + 0.26, 0);
          cp.rotation.y = Math.PI / 2;
          group.add(cp);
        }

        // Reciprocating Session Sync / ACK pulses inside the glass waveguide
        for (let s = 0; s < 4; s++) {
          const pulse = new THREE.Mesh(
            new THREE.SphereGeometry(0.085, 10, 10),
            new THREE.MeshStandardMaterial({
              color: s % 2 === 0 ? 0x38bdf8 : 0x34d399,
              emissive: s % 2 === 0 ? 0x38bdf8 : 0x34d399,
              emissiveIntensity: 1.9,
            })
          );
          pulse.position.set(0, deckY + 0.26, 0);
          group.add(pulse);
          sessionPulses.push({ mesh: pulse, dir: s % 2 === 0 ? 1 : -1, offset: s * 0.25 });
        }
      } else if (layer.id === 4) {
        // L4 TRANSPORT: Dual Machined Port-Manifold Linear Conveyors + Moving TCP/UDP Cartridges
        [-0.44, 0.44].forEach((pz, laneIdx) => {
          const track = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.075, 0.26), titaniumMat);
          track.position.set(0, deckY + 0.04, pz);
          group.add(track);
          [-1.46, 1.46].forEach((mx) => {
            const gate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.38), gunmetalMat);
            gate.position.set(mx, deckY + 0.18, pz);
            group.add(gate);
            const gateTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.4), goldMat);
            gateTrim.position.set(mx, deckY + 0.36, pz);
            group.add(gateTrim);
          });
          for (let b = 0; b < 3; b++) {
            const blk = new THREE.Mesh(
              createBeveledChassisGeometry(0.32, 0.18, 0.24, 0.03, 0.01),
              accentMat
            );
            blk.position.set(0, deckY + 0.18, pz);
            group.add(blk);
            movingBlocks.push({ mesh: blk, offset: b / 3 + laneIdx * 0.18, zLane: pz });
          }
        });
      } else if (layer.id === 3) {
        // L3 NETWORK: Octagonal Core Routing Engine with Turbine Cooler & 4 Animated Fiber Hop Arms
        const routerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 0.34, 8), coreMat);
        routerCore.position.set(0, deckY + 0.17, 0);
        group.add(routerCore);
        const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.036, 10, 28), accentMat);
        compassRing.rotation.x = Math.PI / 2;
        compassRing.position.set(0, deckY + 0.36, 0);
        group.add(compassRing);
        const topRotor = buildCoolingFan(0.28, layer.hexColor, 'y');
        topRotor.position.set(0, deckY + 0.35, 0);
        group.add(topRotor);

        [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang, i) => {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.085, 0.14), brushedSteelMat);
          arm.position.set(Math.cos(ang) * 0.96, deckY + 0.08, Math.sin(ang) * 0.66);
          arm.rotation.y = -ang;
          group.add(arm);
          const hopNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), accentMat);
          hopNode.position.set(Math.cos(ang) * 1.42, deckY + 0.2, Math.sin(ang) * 0.94);
          hopNode.userData.blinkPhase = i * 1.5;
          hopNode.userData.blinkSpeed = 5.5;
          group.add(hopNode);

          // Live traveling IP hop packet gliding along each directional arm
          const hopPkt = new THREE.Mesh(
            new THREE.SphereGeometry(0.065, 10, 10),
            new THREE.MeshStandardMaterial({
              color: 0xfbbf24,
              emissive: 0xf59e0b,
              emissiveIntensity: 1.9,
            })
          );
          hopPkt.position.set(0, deckY + 0.17, 0);
          group.add(hopPkt);
          l3HopPackets.push({ mesh: hopPkt, angle: ang, offset: i * 0.25 });
        });
      } else if (layer.id === 2) {
        // L2 DATA LINK: 12-Port Managed Switch Assembly + 4 QSFP28 Fiber Uplinks + MAC ASIC Heatsink
        const swChassis = new THREE.Mesh(
          createBeveledChassisGeometry(3.1, 0.28, 1.08, 0.05, 0.015),
          gunmetalMat
        );
        swChassis.position.set(0, deckY + 0.14, 0);
        group.add(swChassis);

        // Finned MAC-table ASIC heatsink on top of switch
        for (let f = -4; f <= 4; f++) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.62), brushedSteelMat);
          fin.position.set(f * 0.11, deckY + 0.32, -0.05);
          group.add(fin);
        }

        for (let p = 0; p < 10; p++) {
          const px = -1.25 + p * 0.21;
          const shield = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.12, 0.06), brushedSteelMat);
          shield.position.set(px, deckY + 0.12, 0.55);
          group.add(shield);
          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.04, 0.03),
            new THREE.MeshStandardMaterial({
              color: p % 3 === 0 ? layer.hexColor : 0x34d399,
              emissive: p % 3 === 0 ? layer.hexColor : 0x34d399,
              emissiveIntensity: 1.75,
            })
          );
          led.position.set(px, deckY + 0.23, 0.56);
          led.userData.blinkPhase = p * 0.85;
          led.userData.blinkSpeed = 8 + (p % 3) * 2;
          group.add(led);
        }
        [0.98, 1.17, 1.36].forEach((sx) => {
          const sfp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.08), goldMat);
          sfp.position.set(sx, deckY + 0.12, 0.56);
          group.add(sfp);
        });
      } else if (layer.id === 1) {
        // L1 PHYSICAL: Cutaway 4-Pair Cat-6A Twisted Copper + Glass Fiber Laser + Live 3D Oscillating Sine Wave
        const copperA = buildHelixTube(3.1, 0.085, 5, 0, 0.028, 0xd97706);
        copperA.position.set(0, deckY + 0.18, 0.56);
        const copperB = buildHelixTube(3.1, 0.085, 5, Math.PI, 0.028, 0xf59e0b);
        copperB.position.set(0, deckY + 0.18, 0.56);
        const copperC = buildHelixTube(3.1, 0.085, 5, Math.PI / 2, 0.024, 0x38bdf8);
        copperC.position.set(0, deckY + 0.18, 0.56);
        group.add(copperA, copperB, copperC);

        // Translucent cutaway jacket around Cat-6A cable
        const jacket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.145, 0.145, 2.2, 18, 1, true),
          new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.22,
            roughness: 0.12,
            side: THREE.DoubleSide,
          })
        );
        jacket.rotation.z = Math.PI / 2;
        jacket.position.set(0, deckY + 0.18, 0.56);
        group.add(jacket);

        // Glass Cladding Optical Fiber + Glowing Laser Core
        const cladding = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.12, 3.1, 18),
          new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0.34,
            roughness: 0.06,
            clearcoat: 1.0,
          })
        );
        cladding.rotation.z = Math.PI / 2;
        cladding.position.set(0, deckY + 0.2, -0.56);
        group.add(cladding);

        const laserCore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.042, 0.042, 3.1, 12),
          accentMat
        );
        laserCore.rotation.z = Math.PI / 2;
        laserCore.position.set(0, deckY + 0.2, -0.56);
        group.add(laserCore);

        // Live 3D Oscillating Electrical Voltage / Carrier Signal Array along center line
        const nodeGeo = new THREE.SphereGeometry(0.048, 8, 8);
        const nodeMat = new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x22d3ee,
          emissiveIntensity: 1.85,
        });
        for (let n = 0; n < 18; n++) {
          const node = new THREE.Mesh(nodeGeo, nodeMat);
          const nx = THREE.MathUtils.lerp(-1.35, 1.35, n / 17);
          node.position.set(nx, deckY + 0.24, 0);
          group.add(node);
          l1WaveNodes.push(node);
        }

        // End RJ-45 / LC Terminators
        [-1.58, 1.58].forEach((tx) => {
          const termC = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.28), goldMat);
          termC.position.set(tx, deckY + 0.18, 0.56);
          group.add(termC);
          const termF = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.26), brushedSteelMat);
          termF.position.set(tx, deckY + 0.2, -0.56);
          group.add(termF);
        });
      }

      // Invisible simplified raycast collision proxy
      const proxy = new THREE.Mesh(
        new THREE.BoxGeometry(slabW + 0.25, slabH + 0.44, slabD + 0.25),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      proxy.userData.layerId = layer.id;
      group.add(proxy);
      pickProxies.push(proxy);

      const baseIndex = layer.id - 4;
      group.position.y = baseIndex * 1.0;

      scene.add(group);
      layerGroups.set(layer.id, group);
    });

    // Vertical Optical Data Bus Conduits + Animated Bi-Directional Packets
    const busPositions: [number, number][] = [
      [-1.72, -1.1],
      [1.72, -1.1],
      [-1.72, 1.1],
      [1.72, 1.1],
    ];
    const busMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
    });
    const busRods: THREE.Mesh[] = [];
    busPositions.forEach(([bx, bz]) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1, 10), busMat);
      rod.position.set(bx, 0, bz);
      scene.add(rod);
      busRods.push(rod);
    });

    const packets: { mesh: THREE.Mesh; offset: number; dir: number; bx: number; bz: number }[] = [];
    const pktGeo = new THREE.OctahedronGeometry(0.105, 0);
    busPositions.forEach(([bx, bz], idx) => {
      for (let k = 0; k < 2; k++) {
        const isDown = idx % 2 === 0;
        const pktMat = new THREE.MeshStandardMaterial({
          color: isDown ? 0x38bdf8 : 0x34d399,
          emissive: isDown ? 0x38bdf8 : 0x34d399,
          emissiveIntensity: 2.0,
          roughness: 0.1,
        });
        const mesh = new THREE.Mesh(pktGeo, pktMat);
        scene.add(mesh);
        packets.push({
          mesh,
          offset: k * 0.5 + idx * 0.17,
          dir: isDown ? -1 : 1,
          bx,
          bz,
        });
      }
    });

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTime = 0;

    const getHitLayer = (clientX: number, clientY: number): number | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickProxies, false);
      return hits.length > 0 ? (hits[0].object.userData.layerId as number) : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) < 6) {
        const hit = getHitLayer(e.clientX, e.clientY);
        if (hit !== null) onSelectRef.current(hit);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 45) return;
      lastHoverTime = now;
      const hit = getHitLayer(e.clientX, e.clientY);
      stateRef.current.hoveredLayer = hit;
      renderer.domElement.style.cursor = hit !== null ? 'pointer' : 'grab';
      setHoveredLayer((prev) => (prev === hit ? prev : hit));
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let flowClock = 0;
    let lastConsoleTick = -1;

    studio.startLoop((delta, elapsed) => {
      const st = stateRef.current;
      const speed = st.clockSpeed;
      const spacing = 0.64 + (st.exploded / 100) * 0.72;

      // Update Live Crown OLED Oscilloscope Console at ~14 Hz
      if (elapsed - lastConsoleTick > 0.07) {
        lastConsoleTick = elapsed;
        const activeLayerObj =
          OSI_LAYERS.find((l) => l.id === st.selectedLayer) ?? OSI_LAYERS[0];
        liveConsole.update({
          elapsed,
          layerId: activeLayerObj.id,
          layerName: activeLayerObj.shortName,
          pdu: activeLayerObj.pdu,
          accentHex: activeLayerObj.color,
          speedMult: speed,
          viewMode: st.inspectionMode,
        });
      }

      // Animate fans, blinking LEDs & turbines at current clock multiplier
      animateHardwareGroup(scene, elapsed, delta, st.animateFlow ? speed : 0.25);

      // Update Blade Positions, Telescoping Drawer Rails & Inspection Material Modes (Alloy / Cutaway / Thermal)
      layerGroups.forEach((group, layerId) => {
        const idx = layerId - 4;
        const targetY = idx * spacing;
        const isSelected = layerId === st.selectedLayer;
        const isHovered = layerId === st.hoveredLayer;
        // Selected blade mechanically glides forward like a hot-swap enterprise server drawer!
        const targetZ = isSelected ? 0.86 : isHovered ? 0.24 : 0;
        const targetScale = isSelected ? 1.035 : isHovered ? 1.012 : 1;

        group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 6, delta);
        group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, 7, delta);
        const s = THREE.MathUtils.damp(group.scale.x, targetScale, 7, delta);
        group.scale.set(s, s, s);

        // Extend telescoping stainless-steel drawer rails seamlessly as blade glides out
        const rails = layerDrawerRails.get(layerId);
        if (rails) {
          const slideOut = Math.max(0.05, group.position.z);
          rails.forEach((rail) => {
            rail.scale.z = slideOut + 0.15;
            rail.position.z = -slabD / 2 - slideOut * 0.48;
          });
        }

        // Apply Inspection Mode (Alloy vs Cutaway Glass vs FLIR IR Thermal Imaging)
        const shellMat = layerShellMats.get(layerId);
        const coreMat = layerCoreMats.get(layerId);
        if (shellMat) {
          const wantCutaway = st.inspectionMode === 'cutaway';
          const wantThermal = st.inspectionMode === 'thermal';
          if (shellMat.transparent !== wantCutaway) {
            shellMat.transparent = wantCutaway;
            shellMat.needsUpdate = true;
          }
          shellMat.opacity = THREE.MathUtils.damp(shellMat.opacity, wantCutaway ? 0.28 : 1, 7, delta);

          if (wantThermal) {
            // FLIR IR colormap: selected & high-load blades glow crimson/amber, cooler blades deep indigo
            _tmpColor.setHex(isSelected ? 0x7c1d32 : 0x101c4d);
            shellMat.color.lerp(_tmpColor, Math.min(1, delta * 7));
            _tmpColor.setHex(isSelected ? 0xf97316 : 0x1d4ed8);
            shellMat.emissive.lerp(_tmpColor, Math.min(1, delta * 7));
            shellMat.emissiveIntensity = THREE.MathUtils.damp(
              shellMat.emissiveIntensity,
              isSelected ? 0.62 * speed : 0.26,
              6,
              delta
            );
          } else {
            _tmpColor.setHex(0x141d2f);
            shellMat.color.lerp(_tmpColor, Math.min(1, delta * 7));
            _tmpColor.setHex(0x000000);
            shellMat.emissive.lerp(_tmpColor, Math.min(1, delta * 7));
            shellMat.emissiveIntensity = THREE.MathUtils.damp(shellMat.emissiveIntensity, 0, 6, delta);
          }
        }

        if (coreMat) {
          if (st.inspectionMode === 'thermal') {
            _tmpColor.setHex(isSelected ? 0xfef08a : 0xf97316);
            coreMat.emissive.lerp(_tmpColor, Math.min(1, delta * 7));
            coreMat.emissiveIntensity = THREE.MathUtils.damp(
              coreMat.emissiveIntensity,
              (isSelected ? 1.85 : 1.05) * (0.7 + speed * 0.35),
              6,
              delta
            );
          } else {
            const layerObj = OSI_LAYERS.find((l) => l.id === layerId);
            _tmpColor.setHex(layerObj ? layerObj.hexColor : 0x38bdf8);
            coreMat.emissive.lerp(_tmpColor, Math.min(1, delta * 7));
            coreMat.emissiveIntensity = THREE.MathUtils.damp(coreMat.emissiveIntensity, 0.25, 6, delta);
          }
        }

        const accentMat = layerAccentMats.get(layerId);
        if (accentMat) {
          const targetEmissive = isSelected ? 1.75 : isHovered ? 1.15 : 0.52;
          accentMat.emissiveIntensity = THREE.MathUtils.damp(
            accentMat.emissiveIntensity,
            targetEmissive,
            6,
            delta
          );
        }

        group.children.forEach((child) => {
          if (child.userData.spin) child.rotation.y += delta * 0.95 * speed;
          if (child.userData.spinReverse) child.rotation.x -= delta * 1.15 * speed;
        });
      });

      // Animate internal layer scientific mechanisms
      if (st.animateFlow) {
        flowClock += delta * 0.32 * speed;
      }

      // L4 Transport sliding segment cartridges
      movingBlocks.forEach((mb) => {
        const t = (flowClock + mb.offset) % 1;
        mb.mesh.position.x = THREE.MathUtils.lerp(-1.15, 1.15, t);
      });

      // L5 Session reciprocating handshake pulses
      sessionPulses.forEach((sp) => {
        const raw = (flowClock * 1.4 + sp.offset) % 1;
        const norm = sp.dir > 0 ? raw : 1 - raw;
        sp.mesh.position.x = THREE.MathUtils.lerp(-1.12, 1.12, norm);
        sp.mesh.visible = st.animateFlow;
      });

      // L3 Network directional fiber hop packets
      l3HopPackets.forEach((hp) => {
        const t = (flowClock * 1.6 + hp.offset) % 1;
        hp.mesh.position.x = Math.cos(hp.angle) * (0.46 + t * 0.96);
        hp.mesh.position.z = Math.sin(hp.angle) * (0.34 + t * 0.6);
        hp.mesh.visible = st.animateFlow;
      });

      // L1 Physical live oscillating 3D sinusoidal carrier voltage waveform
      l1WaveNodes.forEach((node, idx) => {
        const phase = idx * 0.55 - elapsed * 6.5 * speed;
        node.position.y = slabH / 2 + 0.25 + Math.sin(phase) * 0.14;
      });

      // Dynamically stretch Telescopic Columns, Ball-Screws, Optical Backplane & Crown Canopy
      const topBladeY = 3 * spacing;
      const crownTargetY = topBladeY + 1.05;
      crownGroup.position.y = THREE.MathUtils.damp(crownGroup.position.y, crownTargetY, 6, delta);

      const rackSpan = crownGroup.position.y - -4.08;
      const midY = -4.08 + rackSpan / 2;

      rackColumns.forEach((col) => {
        col.scale.y = rackSpan;
        col.position.y = midY;
      });
      leadScrews.forEach((screw) => {
        screw.scale.y = rackSpan;
        screw.position.y = midY;
        if (st.animateFlow) screw.rotation.y += delta * 2.5 * speed;
      });

      backplaneSpine.scale.y = Math.max(rackSpan - 0.3, 3.6);
      backplaneSpine.position.y = midY;
      rearBusbars.forEach((bar) => {
        bar.scale.y = Math.max(rackSpan - 0.3, 3.6);
        bar.position.y = midY;
      });

      const busSpan = Math.max(spacing * 6.2 + 0.85, 4.4);
      busRods.forEach((rod) => {
        rod.scale.y = THREE.MathUtils.damp(rod.scale.y, busSpan, 6, delta);
      });

      packets.forEach((p) => {
        p.mesh.visible = st.animateFlow;
        const rawT = (flowClock + p.offset) % 1;
        const norm = p.dir < 0 ? 1 - rawT : rawT;
        p.mesh.position.set(p.bx, (norm - 0.5) * busSpan, p.bz);
        p.mesh.rotation.y = elapsed * 3.8 * speed;
      });

      if (st.zoomDelta !== 0) {
        const dirVec = _targetVec.copy(camera.position).sub(controls.target);
        const nextLen = THREE.MathUtils.clamp(dirVec.length() + st.zoomDelta, 4.5, 18.5);
        dirVec.setLength(nextLen);
        camera.position.copy(controls.target).add(dirVec);
        st.zoomDelta = 0;
      }

      if (st.resetRequested) {
        st.cameraPreset = 'iso';
        st.resetRequested = false;
      }

      if (st.cameraPreset) {
        const focusY = (st.selectedLayer - 4) * spacing;
        if (st.cameraPreset === 'iso') {
          _camGoal.set(7.8, 4.7, 9.6);
          _targetVec.set(0, 0.35, 0);
        } else if (st.cameraPreset === 'front') {
          _camGoal.set(0, 0.45, 11.2);
          _targetVec.set(0, 0.35, 0);
        } else if (st.cameraPreset === 'top') {
          _camGoal.set(0, 12.6, 2.8);
          _targetVec.set(0, 0.2, 0);
        } else {
          _camGoal.set(4.8, focusY + 1.35, 5.8);
          _targetVec.set(0, focusY, 0.72);
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetVec.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetVec.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetVec.z, 5, delta);
        if (camera.position.distanceTo(_camGoal) < 0.08) {
          st.cameraPreset = null;
        }
      }

      controls.autoRotate = st.autoRotate && !isSoftwareGl;
      controls.autoRotateSpeed = 0.95;
      controls.update();
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      studio.dispose();
    };
  }, [dark, compact]);

  const toggleFullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const hoveredInfo = hoveredLayer
    ? OSI_LAYERS.find((l) => l.id === hoveredLayer)
    : null;

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-full min-h-[420px] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-[#E8EFF8] dark:bg-[#050912]"
    >
      <div ref={containerRef} className="w-full h-full" />

      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2 rounded-lg bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs">
        <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
          OSI-X9000 Mainframe
        </span>
        <span className="text-slate-400" aria-hidden="true">·</span>
        <span className="text-slate-600 dark:text-slate-400">
          {hoveredInfo
            ? `L${hoveredInfo.id} ${hoveredInfo.shortName} Blade (${hoveredInfo.pdu}) — Click to slide out`
            : 'Drag to orbit · Scroll to zoom · Click any blade to slide out'}
        </span>
      </div>

      {!compact && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[97%]">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1 flex items-center gap-1.5 rounded-t-lg bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockOpen ? 'Hide Machine Controls' : 'Show Machine Controls'}</span>
          </button>

          {dockOpen && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 shadow-lg">
              {/* Explode / Linear Actuator Spread */}
              <div className="flex items-center gap-2 pr-2 border-r border-slate-200 dark:border-slate-800">
                <Layers className="w-4 h-4 text-cyan-500 shrink-0" />
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  Actuator: <span className="font-mono tabular-nums">{exploded}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={exploded}
                  onChange={(e) => setExploded(Number(e.target.value))}
                  aria-label="Vertical layer separation"
                  className="w-20 accent-cyan-500 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setExploded((v) => (v > 20 ? 0 : 90))}
                  className="px-2 py-1 text-xs font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-cyan-500 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {exploded > 20 ? 'Assemble' : 'Explode'}
                </button>
              </div>

              {/* 3-Mode Chassis Inspection Switcher (Alloy / Cutaway / IR Thermal) */}
              <div className="flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
                {(
                  [
                    { id: 'alloy', label: 'Alloy', icon: Cpu },
                    { id: 'cutaway', label: 'Cutaway', icon: Eye },
                    { id: 'thermal', label: 'IR Thermal', icon: Flame },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = inspectionMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setInspectionMode(m.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? m.id === 'thermal'
                            ? 'bg-amber-600 text-white'
                            : 'bg-cyan-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clock & Cooling Turbine Speed Multiplier */}
              <div className="flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
                <Gauge className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 mr-0.5" />
                {[0.5, 1, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setClockSpeed(spd)}
                    className={`px-1.5 py-1 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                      clockSpeed === spd
                        ? 'bg-cyan-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
                {(
                  [
                    ['iso', 'Iso'],
                    ['front', 'Front'],
                    ['top', 'Top'],
                    ['focus', `Focus L${selectedLayer}`],
                  ] as const
                ).map(([preset, label]) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      stateRef.current.cameraPreset = preset;
                    }}
                    className="px-2 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Playback & Viewport Actions */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAnimateFlow((v) => !v)}
                  title={animateFlow ? 'Pause machine bus' : 'Resume machine bus'}
                  className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
                >
                  {animateFlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  title="Toggle auto-rotate"
                  className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                    autoRotate
                      ? 'bg-cyan-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stateRef.current.zoomDelta = -1.6;
                  }}
                  title="Zoom in"
                  className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stateRef.current.zoomDelta = 1.6;
                  }}
                  title="Zoom out"
                  className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExploded(62);
                    setAutoRotate(false);
                    setInspectionMode('alloy');
                    setClockSpeed(1);
                    stateRef.current.resetRequested = true;
                  }}
                  title="Reset view"
                  className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title="Full screen"
                  className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
