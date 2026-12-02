import * as THREE from 'three';
import { DeviceKind } from '../types/osi';
import {
  createBrushedMetalBumpTexture,
  createCarbonFiberTexture,
  createMonitorScreenTexture,
  createVentGrilleTexture,
} from './engine';

/** Helper: Create a chamfered rounded-box geometry using ExtrudeGeometry */
export function createBeveledChassisGeometry(
  width: number,
  height: number,
  depth: number,
  radius = 0.05,
  bevel = 0.025
): THREE.BufferGeometry {
  const w = width - bevel * 2;
  const d = depth - bevel * 2;
  const r = Math.min(radius, w / 3, d / 3);
  const x = -w / 2;
  const y = -d / 2;

  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + d - r);
  shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  shape.lineTo(x + r, y + d);
  shape.quadraticCurveTo(x, y + d, x, y + d - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/** Build a precision multi-blade turbine cooling fan sub-assembly with protective struts */
export function buildCoolingFan(
  radius: number,
  accentHex: number,
  spinAxis: 'x' | 'y' | 'z' = 'z'
): THREE.Group {
  const fanGroup = new THREE.Group();
  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.78,
    roughness: 0.3,
  });
  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.14, 10, 24),
    shroudMat
  );
  if (spinAxis === 'y') shroud.rotation.x = Math.PI / 2;
  if (spinAxis === 'x') shroud.rotation.y = Math.PI / 2;
  fanGroup.add(shroud);

  // Subtle glowing inner LED ring
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.88, radius * 0.035, 8, 24),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    })
  );
  if (spinAxis === 'y') glowRing.rotation.x = Math.PI / 2;
  if (spinAxis === 'x') glowRing.rotation.y = Math.PI / 2;
  fanGroup.add(glowRing);

  const rotor = new THREE.Group();
  rotor.userData.fanSpin = spinAxis;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, radius * 0.26, 14),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.0,
      metalness: 0.45,
      roughness: 0.22,
    })
  );
  if (spinAxis === 'z') hub.rotation.x = Math.PI / 2;
  if (spinAxis === 'x') hub.rotation.z = Math.PI / 2;
  rotor.add(hub);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x3b4c66,
    metalness: 0.65,
    roughness: 0.26,
  });
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.62, radius * 0.15, radius * 0.045),
      bladeMat
    );
    if (spinAxis === 'z') {
      blade.position.set(Math.cos(angle) * radius * 0.44, Math.sin(angle) * radius * 0.44, 0);
      blade.rotation.z = angle;
      blade.rotation.y = 0.42;
    } else if (spinAxis === 'y') {
      blade.position.set(Math.cos(angle) * radius * 0.44, 0, Math.sin(angle) * radius * 0.44);
      blade.rotation.x = Math.PI / 2 + 0.42;
      blade.rotation.z = -angle;
    } else {
      blade.position.set(0, Math.cos(angle) * radius * 0.44, Math.sin(angle) * radius * 0.44);
      blade.rotation.y = Math.PI / 2;
      blade.rotation.x = angle;
    }
    rotor.add(blade);
  }
  fanGroup.add(rotor);
  return fanGroup;
}

/**
 * Animates all realistic mechanical & electronic details (spinning cooling turbines,
 * blinking NIC/HDD activity LEDs, RF halo pulses) inside any scene or device group.
 */
export function animateHardwareGroup(
  root: THREE.Object3D,
  elapsed: number,
  delta: number,
  speedMult = 1
) {
  const spinStep = delta * 10.5 * speedMult;
  root.traverse((obj) => {
    const axis = obj.userData.fanSpin as 'x' | 'y' | 'z' | undefined;
    if (axis) {
      if (axis === 'x') obj.rotation.x += spinStep;
      else if (axis === 'y') obj.rotation.y += spinStep;
      else obj.rotation.z += spinStep;
    }
    if (typeof obj.userData.blinkPhase === 'number') {
      const mesh = obj as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat && mat.emissiveIntensity !== undefined) {
        const wave = Math.sin(
          elapsed * obj.userData.blinkSpeed * speedMult + obj.userData.blinkPhase
        );
        mat.emissiveIntensity = wave > 0.12 ? 2.0 : 0.22;
      }
    }
    if (obj.userData.rfPulse) {
      const t = (elapsed * 0.65 * speedMult + (obj.userData.rfOffset || 0)) % 1;
      obj.scale.setScalar(0.65 + t * 1.15);
      const m = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (m) m.opacity = (1 - t) * 0.68;
    }
  });
}

/**
 * Builds ultra-detailed, industrial-grade composite 3D networking machines (18–36 sub-parts)
 * with chamfered anodized titanium, carbon-fiber weave, copper heatpipes, AIO liquid cooling,
 * spinning turbines, gold RJ-45/SFP+ contacts, articulated MIMO antennas, OLED UIs & LEDs.
 */
export function buildHardwareDeviceMesh(
  kind: DeviceKind,
  accentHex = 0x38bdf8,
  online = true
): THREE.Group {
  const group = new THREE.Group();
  const accentCss = `#${accentHex.toString(16).padStart(6, '0')}`;
  const bumpTex = createBrushedMetalBumpTexture();
  const carbonTex = createCarbonFiberTexture();
  const ventTex = createVentGrilleTexture();

  const anodizedMetal = new THREE.MeshPhysicalMaterial({
    color: 0x151e30,
    metalness: 0.8,
    roughness: 0.26,
    bumpMap: bumpTex,
    bumpScale: 0.008,
    clearcoat: 0.38,
    clearcoatRoughness: 0.22,
  });

  const carbonMat = new THREE.MeshPhysicalMaterial({
    map: carbonTex,
    color: 0x334155,
    metalness: 0.45,
    roughness: 0.34,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });

  const brushedAlum = new THREE.MeshPhysicalMaterial({
    color: 0x8597ae,
    metalness: 0.92,
    roughness: 0.2,
    bumpMap: bumpTex,
    bumpScale: 0.006,
    clearcoat: 0.28,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.95,
    roughness: 0.22,
  });

  const mattePolymer = new THREE.MeshStandardMaterial({
    color: 0x202a3d,
    metalness: 0.15,
    roughness: 0.7,
  });

  const goldContact = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.96,
    roughness: 0.15,
  });

  const temperedGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.07,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  const ventMat = new THREE.MeshStandardMaterial({
    map: ventTex,
    metalness: 0.58,
    roughness: 0.5,
  });

  const makeLed = (color: number, blink = false, phase = 0, speed = 7) => {
    const mat = new THREE.MeshStandardMaterial({
      color: online ? color : 0xef4444,
      emissive: online ? color : 0xef4444,
      emissiveIntensity: online ? 1.7 : 0.75,
      roughness: 0.15,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.026, 0.02), mat);
    if (blink && online) {
      m.userData.blinkPhase = phase;
      m.userData.blinkSpeed = speed;
    }
    return m;
  };

  if (kind === 'desktop') {
    // 1. Machined Aluminum V-Stand + Ergonomic Tilt Arm
    const standBase = new THREE.Mesh(
      createBeveledChassisGeometry(0.78, 0.045, 0.54, 0.06, 0.012),
      brushedAlum
    );
    standBase.position.set(-0.22, 0.025, 0);
    group.add(standBase);

    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.08), brushedAlum);
    standNeck.position.set(-0.22, 0.27, -0.1);
    standNeck.rotation.x = 0.12;
    group.add(standNeck);

    // 2. Ultrawide Slim-Bezel Monitor with Live Packet Analyzer Display
    const monitorHousing = new THREE.Mesh(
      createBeveledChassisGeometry(1.38, 0.78, 0.078, 0.04, 0.015),
      anodizedMetal
    );
    monitorHousing.rotation.x = Math.PI / 2;
    monitorHousing.position.set(-0.22, 0.77, -0.02);
    group.add(monitorHousing);

    const screenTex = createMonitorScreenTexture(accentCss, 'desktop');
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, 0.66),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: online ? 0xffffff : 0x331111,
        emissiveIntensity: online ? 0.9 : 0.1,
        roughness: 0.1,
        metalness: 0.08,
      })
    );
    screen.position.set(-0.22, 0.77, 0.024);
    group.add(screen);

    // 3. Mechanical Backlit Keyboard + Sculpted Ergonomic Mouse
    const kbBase = new THREE.Mesh(
      createBeveledChassisGeometry(0.94, 0.045, 0.31, 0.03, 0.01),
      anodizedMetal
    );
    kbBase.position.set(-0.28, 0.025, 0.48);
    kbBase.rotation.x = 0.07;
    group.add(kbBase);

    for (let r = 0; r < 3; r++) {
      const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.024, 0.055), mattePolymer);
      keyRow.position.set(-0.28, 0.055, 0.39 + r * 0.085);
      keyRow.rotation.x = 0.07;
      group.add(keyRow);
    }

    const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.08, 6, 12), mattePolymer);
    mouse.rotation.x = Math.PI / 2;
    mouse.scale.set(1.1, 0.65, 1.0);
    mouse.position.set(0.32, 0.035, 0.48);
    group.add(mouse);

    // 4. Liquid-Cooled Glass-Side Engineering Workstation Tower
    const towerX = 0.84;
    const towerFrame = new THREE.Mesh(
      createBeveledChassisGeometry(0.44, 0.98, 0.86, 0.04, 0.018),
      anodizedMetal
    );
    towerFrame.position.set(towerX, 0.49, -0.04);
    group.add(towerFrame);

    // Top carbon-fiber exhaust panel
    const topVent = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.74), carbonMat);
    topVent.position.set(towerX, 0.99, -0.04);
    group.add(topVent);

    // Front honeycomb intake grille with 2 spinning intake turbines
    const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.84), ventMat);
    frontMesh.position.set(towerX, 0.49, 0.395);
    group.add(frontMesh);

    if (online) {
      [0.3, 0.66].forEach((fy) => {
        const fan = buildCoolingFan(0.14, accentHex, 'z');
        fan.position.set(towerX, fy, 0.378);
        group.add(fan);
      });
    }

    // Internal GPU shroud, copper heatpipes, 4 RAM DIMMs & AIO Liquid Cooler behind Tempered Glass
    const glassPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.84), temperedGlass);
    glassPanel.rotation.y = -Math.PI / 2;
    glassPanel.position.set(towerX - 0.225, 0.49, -0.04);
    group.add(glassPanel);

    // GPU card with glowing accent strip & copper heatpipe
    const gpuBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.52), mattePolymer);
    gpuBody.position.set(towerX - 0.1, 0.38, -0.05);
    group.add(gpuBody);

    const gpuBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.03, 0.48),
      new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: online ? 1.35 : 0.05,
      })
    );
    gpuBar.position.set(towerX - 0.175, 0.39, -0.05);
    group.add(gpuBar);

    const gpuPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8), copperMat);
    gpuPipe.rotation.x = Math.PI / 2;
    gpuPipe.position.set(towerX - 0.17, 0.345, -0.05);
    group.add(gpuPipe);

    // AIO Liquid Cooler CPU Pump Block + Curved Coolant Tubes
    const aioBlock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: online ? accentHex : 0x111111,
        emissiveIntensity: 0.75,
        metalness: 0.8,
        roughness: 0.2,
      })
    );
    aioBlock.rotation.z = Math.PI / 2;
    aioBlock.position.set(towerX - 0.12, 0.66, -0.1);
    group.add(aioBlock);

    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(towerX - 0.14, 0.66, -0.05),
      new THREE.Vector3(towerX - 0.15, 0.78, 0.14),
      new THREE.Vector3(towerX - 0.1, 0.7, 0.3),
    ]);
    const aioTube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 16, 0.015, 8, false), mattePolymer);
    group.add(aioTube);

    // 4 Illuminated DDR5 RAM DIMMs
    for (let m = 0; m < 4; m++) {
      const dimm = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.16, 0.014),
        new THREE.MeshStandardMaterial({
          color: accentHex,
          emissive: accentHex,
          emissiveIntensity: online ? 1.0 : 0.1,
        })
      );
      dimm.position.set(towerX - 0.12, 0.66, 0.05 + m * 0.028);
      group.add(dimm);
    }

    const pwrLed = makeLed(0x34d399, false);
    pwrLed.position.set(towerX - 0.1, 0.93, 0.398);
    const hddLed = makeLed(accentHex, true, 1.2, 11);
    hddLed.position.set(towerX + 0.02, 0.93, 0.398);
    group.add(pwrLed, hddLed);
  } else if (kind === 'laptop') {
    // 1. CNC Machined Aluminum Unibody Base
    const deck = new THREE.Mesh(
      createBeveledChassisGeometry(1.14, 0.055, 0.8, 0.05, 0.012),
      brushedAlum
    );
    deck.position.y = 0.032;
    group.add(deck);

    // Recessed keyboard well with sculpted rows + Glass trackpad
    const kbWell = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.015, 0.38), anodizedMetal);
    kbWell.position.set(0, 0.06, -0.08);
    group.add(kbWell);

    for (let row = 0; row < 4; row++) {
      const keys = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.014, 0.06), mattePolymer);
      keys.position.set(0, 0.068, -0.2 + row * 0.082);
      group.add(keys);
    }

    const trackpad = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.012, 0.21),
      new THREE.MeshPhysicalMaterial({ color: 0x475569, metalness: 0.45, roughness: 0.14, clearcoat: 0.85 })
    );
    trackpad.position.set(0, 0.06, 0.24);
    group.add(trackpad);

    // Gold USB-C & Ethernet side ports
    [-0.22, -0.1].forEach((pz) => {
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.06), goldContact);
      port.position.set(0.57, 0.034, pz);
      group.add(port);
    });

    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 12), anodizedMetal);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.066, -0.36);
    group.add(hinge);

    // 2. Angled Slim Display Lid with Live SSH NetShell Terminal
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.066, -0.37);
    lidGroup.rotation.x = -0.22;

    const lidBody = new THREE.Mesh(
      createBeveledChassisGeometry(1.14, 0.72, 0.038, 0.04, 0.008),
      brushedAlum
    );
    lidBody.rotation.x = Math.PI / 2;
    lidBody.position.set(0, 0.36, 0);
    lidGroup.add(lidBody);

    const screenTex = createMonitorScreenTexture(accentCss, 'laptop');
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.62),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: online ? 0xffffff : 0x331111,
        emissiveIntensity: online ? 0.88 : 0.1,
        roughness: 0.1,
      })
    );
    screen.position.set(0, 0.36, 0.022);
    lidGroup.add(screen);
    group.add(lidGroup);

    const led = makeLed(accentHex, true, 0.4, 6);
    led.position.set(0.43, 0.035, 0.402);
    group.add(led);
  } else if (kind === 'server') {
    // 1. Industrial Enterprise Rack Server Cabinet (24+ sub-parts)
    const plinth = new THREE.Mesh(
      createBeveledChassisGeometry(1.18, 0.09, 1.1, 0.04, 0.015),
      anodizedMetal
    );
    plinth.position.y = 0.045;
    group.add(plinth);

    const cabinet = new THREE.Mesh(
      createBeveledChassisGeometry(1.08, 1.66, 1.0, 0.04, 0.02),
      anodizedMetal
    );
    cabinet.position.y = 0.92;
    group.add(cabinet);

    // Carbon-fiber top deck
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.03, 0.9), carbonMat);
    topDeck.position.y = 1.76;
    group.add(topDeck);

    // Vertical brushed steel rack-mount rails on front corners + rear copper power busbars
    [-0.49, 0.49].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.05), brushedAlum);
      rail.position.set(rx, 0.92, 0.49);
      group.add(rail);

      const busbar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.5, 0.04), copperMat);
      busbar.position.set(rx * 0.72, 0.92, -0.51);
      group.add(busbar);
    });

    // Bottom Dual Redundant Hot-Swap PSU Bays with Green Power LEDs
    [-0.22, 0.22].forEach((px) => {
      const psu = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.06), mattePolymer);
      psu.position.set(px, 0.2, 0.49);
      group.add(psu);
      const psuHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), copperMat);
      psuHandle.position.set(px - 0.06, 0.2, 0.53);
      group.add(psuHandle);
      const psuLed = makeLed(0x22c55e, false);
      psuLed.position.set(px + 0.13, 0.2, 0.53);
      group.add(psuLed);
    });

    // 4 Hot-Swap NVMe Compute Blades with 3 Drive Bays, Pull Latches & Blinking LEDs
    for (let i = 0; i < 4; i++) {
      const by = 0.46 + i * 0.28;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.22, 0.06), mattePolymer);
      blade.position.set(0, by, 0.49);
      group.add(blade);

      for (let d = 0; d < 3; d++) {
        const bay = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.03), ventMat);
        bay.position.set(-0.27 + d * 0.24, by, 0.525);
        group.add(bay);

        const latch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.035), brushedAlum);
        latch.position.set(-0.36 + d * 0.24, by, 0.535);
        group.add(latch);
      }

      const ledA = makeLed(0x34d399, true, i * 1.4, 9 + i);
      ledA.position.set(0.37, by + 0.04, 0.528);
      const ledB = makeLed(accentHex, true, i * 2.1 + 1, 6 + i);
      ledB.position.set(0.37, by - 0.04, 0.528);
      group.add(ledA, ledB);
    }

    // Top OLED telemetry panel
    const oledTex = createMonitorScreenTexture(accentCss, 'oled');
    const oled = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.17),
      new THREE.MeshStandardMaterial({
        map: oledTex,
        emissiveMap: oledTex,
        emissive: online ? 0xffffff : 0x330000,
        emissiveIntensity: online ? 1.0 : 0.2,
      })
    );
    oled.position.set(0, 1.58, 0.506);
    group.add(oled);

    // Top Dual High-RPM Turbine Exhaust Fans
    [-0.25, 0.25].forEach((fx) => {
      const fan = buildCoolingFan(0.21, accentHex, 'y');
      fan.position.set(fx, 1.78, 0);
      group.add(fan);
    });
  } else if (kind === 'router') {
    // 1. Enterprise Core Router with Carbon Deck, Heatsink Fins, 4 MIMO Antennas & Fiber Uplinks
    const chassis = new THREE.Mesh(
      createBeveledChassisGeometry(1.52, 0.38, 0.98, 0.07, 0.025),
      anodizedMetal
    );
    chassis.position.y = 0.21;
    group.add(chassis);

    const carbonTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.025, 0.84), carbonMat);
    carbonTop.position.y = 0.405;
    group.add(carbonTop);

    // Rubber isolation feet
    [
      [-0.6, -0.37],
      [0.6, -0.37],
      [-0.6, 0.37],
      [0.6, 0.37],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 12), mattePolymer);
      foot.position.set(fx, 0.02, fz);
      group.add(foot);
    });

    // Top machined aluminum heatsink fin array with copper heatpipe accent
    for (let f = -4; f <= 4; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.72), brushedAlum);
      fin.position.set(f * 0.125, 0.435, 0);
      group.add(fin);
    }

    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.028, 10, 28),
      new THREE.MeshStandardMaterial({
        color: online ? accentHex : 0xef4444,
        emissive: online ? accentHex : 0xef4444,
        emissiveIntensity: 1.55,
      })
    );
    coreRing.rotation.x = Math.PI / 2;
    coreRing.position.y = 0.47;
    group.add(coreRing);

    // 4 Articulated Dual-Band MIMO Antennas with Brass SMA Collars
    [
      [-0.66, -0.37, 0.16],
      [-0.24, -0.45, 0.06],
      [0.24, -0.45, -0.06],
      [0.66, -0.37, -0.16],
    ].forEach(([ax, az, tilt]) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.085, 12), goldContact);
      collar.position.set(ax, 0.38, az);
      group.add(collar);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.038, 0.84, 12), mattePolymer);
      mast.position.set(ax, 0.76, az);
      mast.rotation.z = tilt;
      group.add(mast);

      const bandRing = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), copperMat);
      bandRing.position.set(ax - Math.sin(tilt) * 0.25, 0.99, az);
      bandRing.rotation.z = tilt;
      group.add(bandRing);

      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), brushedAlum);
      tip.position.set(ax - Math.sin(tilt) * 0.42, 1.17, az);
      group.add(tip);
    });

    // Front Faceplate: 4 Shielded RJ-45 + 2 QSFP+ Optical Cages + OLED
    for (let p = 0; p < 4; p++) {
      const px = -0.56 + p * 0.155;
      const cage = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.04), brushedAlum);
      cage.position.set(px, 0.16, 0.49);
      group.add(cage);

      const goldPin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.05), goldContact);
      goldPin.position.set(px, 0.19, 0.495);
      group.add(goldPin);

      const led = makeLed(0x34d399, true, p * 1.5, 8);
      led.position.set(px, 0.29, 0.495);
      group.add(led);
    }

    // 2 QSFP+ Fiber Uplink Modules with Glowing Cyan LC Plugs
    [0.06, 0.21].forEach((sx, idx) => {
      const sfp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.06), goldContact);
      sfp.position.set(sx, 0.16, 0.495);
      group.add(sfp);
      const lcLed = makeLed(0x22d3ee, true, idx * 2.1, 10);
      lcLed.position.set(sx, 0.29, 0.495);
      group.add(lcLed);
    });

    const oledTex = createMonitorScreenTexture(accentCss, 'oled');
    const oled = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.16),
      new THREE.MeshStandardMaterial({
        map: oledTex,
        emissiveMap: oledTex,
        emissive: online ? 0xffffff : 0x330000,
        emissiveIntensity: online ? 0.95 : 0.2,
      })
    );
    oled.position.set(0.49, 0.21, 0.496);
    group.add(oled);
  } else if (kind === 'switch') {
    // 1. 1U Managed Enterprise Switch with Rack Ears, 16-Port Dual-Row RJ-45, 4 SFP+ & Dual Side Turbines
    const body = new THREE.Mesh(
      createBeveledChassisGeometry(1.72, 0.3, 0.9, 0.035, 0.015),
      anodizedMetal
    );
    body.position.y = 0.16;
    group.add(body);

    [-0.89, 0.89].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.05), brushedAlum);
      ear.position.set(ex, 0.16, 0.42);
      group.add(ear);
    });

    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.025, 0.8), carbonMat);
    topDeck.position.y = 0.315;
    group.add(topDeck);

    // 10 Shielded RJ-45 Ports with Gold Pins & Dual Blinking Activity LEDs
    for (let i = 0; i < 10; i++) {
      const px = -0.72 + i * 0.112;
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.098, 0.04), brushedAlum);
      shield.position.set(px, 0.12, 0.45);
      group.add(shield);

      const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.068, 0.045), mattePolymer);
      cavity.position.set(px, 0.115, 0.455);
      group.add(cavity);

      const led = makeLed(i % 3 === 0 ? accentHex : 0x34d399, true, i * 0.9, 6 + (i % 4) * 2);
      led.position.set(px, 0.23, 0.455);
      group.add(led);
    }

    // 3 Gold SFP+ Fiber Uplink Modules
    [0.44, 0.58, 0.72].forEach((sx, idx) => {
      const sfp = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.1, 0.07), goldContact);
      sfp.position.set(sx, 0.13, 0.46);
      group.add(sfp);
      const sfpLed = makeLed(0x22d3ee, true, idx * 1.7, 10);
      sfpLed.position.set(sx, 0.23, 0.46);
      group.add(sfpLed);
    });

    // Dual Side Exhaust Cooling Turbines
    [-0.18, 0.18].forEach((fz) => {
      const sideFan = buildCoolingFan(0.095, accentHex, 'x');
      sideFan.position.set(0.865, 0.16, fz);
      group.add(sideFan);
    });
  } else if (kind === 'hub') {
    const body = new THREE.Mesh(
      createBeveledChassisGeometry(1.28, 0.25, 0.74, 0.04, 0.015),
      mattePolymer
    );
    body.position.y = 0.135;
    group.add(body);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 0.64), brushedAlum);
    topPlate.position.y = 0.265;
    group.add(topPlate);

    for (let i = 0; i < 6; i++) {
      const px = -0.42 + i * 0.168;
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.04), anodizedMetal);
      port.position.set(px, 0.11, 0.37);
      group.add(port);

      const colLed = makeLed(0xf59e0b, true, i * 0.6, 12);
      colLed.position.set(px, 0.21, 0.375);
      group.add(colLed);
    }
  } else {
    // Enterprise Sculpted Wireless Access Point (LatheGeometry Dome + Finned Base + Animated RF Pulses)
    const lathePts = [
      new THREE.Vector2(0.01, 0.02),
      new THREE.Vector2(0.58, 0.02),
      new THREE.Vector2(0.69, 0.08),
      new THREE.Vector2(0.67, 0.18),
      new THREE.Vector2(0.49, 0.29),
      new THREE.Vector2(0.2, 0.34),
      new THREE.Vector2(0.01, 0.35),
    ];
    const domeGeo = new THREE.LatheGeometry(lathePts, 36);
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.12,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    group.add(dome);

    const heatsinkBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.63, 0.66, 0.065, 32),
      anodizedMetal
    );
    heatsinkBase.position.y = 0.032;
    group.add(heatsinkBase);

    const statusRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.024, 10, 32),
      new THREE.MeshStandardMaterial({
        color: online ? accentHex : 0xef4444,
        emissive: online ? accentHex : 0xef4444,
        emissiveIntensity: 1.75,
      })
    );
    statusRing.rotation.x = Math.PI / 2;
    statusRing.position.y = 0.355;
    group.add(statusRing);

    if (online) {
      for (let r = 0; r < 2; r++) {
        const wave = new THREE.Mesh(
          new THREE.TorusGeometry(0.46, 0.015, 8, 32),
          new THREE.MeshStandardMaterial({
            color: accentHex,
            emissive: accentHex,
            emissiveIntensity: 1.35,
            transparent: true,
            opacity: 0.55,
          })
        );
        wave.rotation.x = Math.PI / 2;
        wave.position.y = 0.43;
        wave.userData.rfPulse = true;
        wave.userData.rfOffset = r * 0.5;
        group.add(wave);
      }
    }
  }

  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  return group;
}
