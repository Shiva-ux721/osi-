import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

let cachedSoftwareGl: boolean | null = null;
let rectAreaInit = false;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export interface StudioContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isSoftwareGl: boolean;
  pmremTexture: THREE.Texture;
  startLoop: (onFrame: (delta: number, elapsed: number) => void) => void;
  stopLoop: () => void;
  dispose: () => void;
}

export function createStudioScene(
  container: HTMLElement,
  options: {
    dark?: boolean;
    fov?: number;
    cameraPos?: [number, number, number];
    fogDensity?: number;
    showGroundGrid?: boolean;
    groundY?: number;
    enableBloom?: boolean;
  } = {}
): StudioContext {
  const isSoftwareGl = detectSoftwareGl();
  const dark = options.dark ?? true;
  const width = Math.max(container.clientWidth, 300);
  const height = Math.max(container.clientHeight, 260);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = dark ? 1.14 : 1.06;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgHex = dark ? 0x050912 : 0xe8eff8;
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.FogExp2(bgHex, options.fogDensity ?? 0.015);

  // Procedural studio reflection environment for titanium, carbon fiber, gold, and optical glass
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const pmremTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  const pmremTexture = pmremTarget.texture;
  scene.environment = pmremTexture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(options.fov ?? 40, width / height, 0.1, 200);
  const [cx, cy, cz] = options.cameraPos ?? [7.5, 5.2, 9.2];
  camera.position.set(cx, cy, cz);

  // Calibrated 3-point warm/cool precision lab lighting rig
  const hemi = new THREE.HemisphereLight(
    dark ? 0xc2e2ff : 0xffffff,
    dark ? 0x0b1324 : 0x8ea2ba,
    dark ? 0.92 : 1.12
  );
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e4, dark ? 2.25 : 1.9);
  keyLight.position.set(9.5, 14.5, 8.5);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, dark ? 1.25 : 0.72);
  rimLight.position.set(-10.5, 8.5, -9.5);
  scene.add(rimLight);

  const accentFill = new THREE.DirectionalLight(0x818cf8, dark ? 0.65 : 0.35);
  accentFill.position.set(6, -3, -8);
  scene.add(accentFill);

  // Studio softboxes for elongated metallic & clearcoat specular highlights (GPU only)
  if (!isSoftwareGl) {
    if (!rectAreaInit) {
      RectAreaLightUniformsLib.init();
      rectAreaInit = true;
    }
    const softboxTop = new THREE.RectAreaLight(0xe0f2fe, 2.3, 9, 4.5);
    softboxTop.position.set(0, 11, 3.5);
    softboxTop.lookAt(0, 0, 0);
    scene.add(softboxTop);

    const softboxSide = new THREE.RectAreaLight(0x818cf8, 1.5, 6.5, 4.5);
    softboxSide.position.set(-9.5, 4.5, 4);
    softboxSide.lookAt(0, 0, 0);
    scene.add(softboxSide);
  }

  // Optional GPU-only calibrated subtle optical bloom for laser cores, LEDs & telemetry
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  const useBloom = !isSoftwareGl && (options.enableBloom ?? dark);
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.32, 0.42, 0.96);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  // Precision Metrology Laboratory Turntable Platform & Contact Shadow
  const groundY = options.groundY ?? -3.6;
  if (options.showGroundGrid !== false) {
    const contactTex = createContactShadowTexture(dark);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: dark ? 0.68 : 0.32,
    });
    const contactPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = groundY + 0.005;
    scene.add(contactPlane);

    // Calibrated optical-bench turntable platter with radial degree markings
    const benchTex = createLabBenchTexture(dark, renderer);
    const benchMat = new THREE.MeshPhysicalMaterial({
      map: benchTex,
      color: dark ? 0x162238 : 0xe2eaf5,
      metalness: dark ? 0.65 : 0.2,
      roughness: dark ? 0.36 : 0.58,
      clearcoat: dark ? 0.35 : 0.15,
      clearcoatRoughness: 0.28,
    });
    const benchDisc = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.95, 0.12, 64), benchMat);
    benchDisc.position.y = groundY - 0.07;
    benchDisc.receiveShadow = true;
    scene.add(benchDisc);

    // Recessed luminous perimeter safety guide ring
    const benchRing = new THREE.Mesh(
      new THREE.RingGeometry(8.38, 8.48, 72),
      new THREE.MeshStandardMaterial({
        color: dark ? 0x22d3ee : 0x0284c7,
        emissive: dark ? 0x0ea5e9 : 0x0284c7,
        emissiveIntensity: dark ? 1.15 : 0.25,
        side: THREE.DoubleSide,
      })
    );
    benchRing.rotation.x = -Math.PI / 2;
    benchRing.position.y = groundY - 0.005;
    scene.add(benchRing);

    const grid = new THREE.GridHelper(
      34,
      34,
      dark ? 0x183052 : 0x94a3b8,
      dark ? 0x0c1629 : 0xcbd5e1
    );
    grid.position.y = groundY - 0.14;
    scene.add(grid);
  }

  let frameId = 0;
  let running = false;
  let disposed = false;
  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!running || disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 85);
    }
  }

  const startLoop = (onFrame: (delta: number, elapsed: number) => void) => {
    if (running || disposed) return;
    running = true;
    clock.start();
    const tick = () => {
      if (!running || disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      onFrame(delta, elapsed);
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  };

  const stopLoop = () => {
    running = false;
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
  };

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 300);
    const h = Math.max(container.clientHeight, 260);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) {
      composer.setSize(w, h);
    }
    if (bloomPass) {
      bloomPass.resolution.set(w, h);
    }
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    stopLoop();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stopLoop();
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    disposeObject3D(scene);
    if (composer) {
      composer.dispose();
    }
    pmremTexture.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    renderer,
    scene,
    camera,
    isSoftwareGl,
    pmremTexture,
    startLoop,
    stopLoop,
    dispose,
  };
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        if (std.roughnessMap) std.roughnessMap.dispose();
        if (std.bumpMap) std.bumpMap.dispose();
        if (std.emissiveMap) std.emissiveMap.dispose();
        m.dispose();
      });
    }
  });
}

/** Precision Metrology Turntable Platter Texture with 360-degree ticks */
export function createLabBenchTexture(
  dark: boolean,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const radGrad = ctx.createRadialGradient(c, c, 40, c, c, c);
  if (dark) {
    radGrad.addColorStop(0, '#121e33');
    radGrad.addColorStop(0.6, '#0c1526');
    radGrad.addColorStop(1, '#080e1a');
  } else {
    radGrad.addColorStop(0, '#eef4fb');
    radGrad.addColorStop(0.7, '#dce7f3');
    radGrad.addColorStop(1, '#cbd8e8');
  }
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  // Concentric machined metrology rings
  [140, 260, 380, 468, 488].forEach((r, idx) => {
    ctx.strokeStyle = dark
      ? idx === 4
        ? 'rgba(56, 189, 248, 0.45)'
        : 'rgba(148, 163, 184, 0.16)'
      : 'rgba(51, 65, 85, 0.18)';
    ctx.lineWidth = idx === 4 ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 72 Radial precision degree tick marks around outer perimeter
  for (let i = 0; i < 72; i++) {
    const ang = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 444 : 458;
    const r1 = 482;
    ctx.strokeStyle = dark
      ? major
        ? 'rgba(56, 189, 248, 0.55)'
        : 'rgba(148, 163, 184, 0.25)'
      : major
        ? 'rgba(15, 23, 42, 0.4)'
        : 'rgba(100, 116, 139, 0.25)';
    ctx.lineWidth = major ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(ang) * r0, c + Math.sin(ang) * r0);
    ctx.lineTo(c + Math.cos(ang) * r1, c + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // Orthogonal optical axis hairlines
  ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(51, 65, 85, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(c, 40);
  ctx.lineTo(c, size - 40);
  ctx.moveTo(40, c);
  ctx.lineTo(size - 40, c);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

/** Soft radial contact shadow plane texture */
export function createContactShadowTexture(dark: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  if (dark) {
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    grad.addColorStop(0.55, 'rgba(3, 8, 20, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
    grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural brushed anodized aluminum bump texture (linear space) */
export function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 108 + Math.floor(((Math.sin(y * 1.9) + Math.cos(y * 5.7)) * 0.5 + 0.5) * 38);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Procedural woven aerospace carbon-fiber twill texture */
export function createCarbonFiberTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0c111b';
  ctx.fillRect(0, 0, 128, 128);
  const step = 16;
  for (let y = 0; y < 128; y += step) {
    for (let x = 0; x < 128; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      const grad = ctx.createLinearGradient(x, y, x + step, y + step);
      if (diag) {
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#1e293b');
      } else {
        grad.addColorStop(0, '#0a0f1c');
        grad.addColorStop(0.5, '#192438');
        grad.addColorStop(1, '#0a0f1c');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

/** Procedural honeycomb server vent grille texture */
export function createVentGrilleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1b263b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#05080f';
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const x = col * 16 + (row % 2 === 0 ? 4 : 12);
      const y = row * 16 + 8;
      ctx.beginPath();
      ctx.arc(x, y, 4.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Live-updating diagnostic OLED oscilloscope canvas for the 3D Mainframe Crown Console */
export interface LiveTelemetryConsole {
  texture: THREE.CanvasTexture;
  update: (opts: {
    elapsed: number;
    layerId: number;
    layerName: string;
    pdu: string;
    accentHex: string;
    speedMult: number;
    viewMode: string;
  }) => void;
}

export function createLiveTelemetryConsole(): LiveTelemetryConsole {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update: LiveTelemetryConsole['update'] = ({
    elapsed,
    layerId,
    layerName,
    pdu,
    accentHex,
    speedMult,
    viewMode,
  }) => {
    ctx.fillStyle = '#040914';
    ctx.fillRect(0, 0, 768, 144);

    // Subtle scanline grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 24; x < 768; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 8);
      ctx.lineTo(x, 136);
      ctx.stroke();
    }

    // Outer instrument bezel
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 760, 136);

    // Left block: Active Blade Telemetry
    ctx.fillStyle = accentHex;
    ctx.fillRect(14, 14, 74, 116);
    ctx.fillStyle = '#040914';
    ctx.font = '800 36px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`L${layerId}`, 51, 74);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 26px "Outfit", sans-serif';
    ctx.fillText(`OSI-X9000 · ${layerName.toUpperCase()}`, 104, 48);

    const gbps = (40 * speedMult + Math.sin(elapsed * 2.5) * 3.4).toFixed(1);
    const temp = (36 + speedMult * 9 + Math.sin(elapsed * 1.1) * 1.4).toFixed(1);
    const rpm = Math.round(2400 * speedMult + Math.cos(elapsed * 3) * 80);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText(`PDU: ${pdu.toUpperCase()}   BUS: ${gbps} Gb/s`, 104, 84);
    ctx.fillStyle = accentHex;
    ctx.fillText(`MODE: ${viewMode.toUpperCase()}   CORE: ${temp}°C   FAN: ${rpm} RPM`, 104, 116);

    // Right block: Real-time Oscilloscope Signal Analyzer
    const scopeX = 504;
    const scopeY = 18;
    const scopeW = 246;
    const scopeH = 108;
    ctx.fillStyle = '#071224';
    ctx.fillRect(scopeX, scopeY, scopeW, scopeH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(scopeX, scopeY, scopeW, scopeH);

    // Live carrier sine wave + digital clock pulse overlay
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= scopeW - 16; px += 4) {
      const t = px * 0.065 + elapsed * 5.2 * speedMult;
      const amp = 24 * Math.sin(t) + 10 * Math.cos(t * 2.3);
      const py = scopeY + scopeH / 2 + amp;
      if (px === 0) ctx.moveTo(scopeX + 8 + px, py);
      else ctx.lineTo(scopeX + 8 + px, py);
    }
    ctx.stroke();

    // Secondary emerald square-wave bitstream trace
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let px = 0; px <= scopeW - 16; px += 14) {
      const bit = Math.sin(px * 0.35 + Math.floor(elapsed * 7 * speedMult)) > 0 ? -1 : 1;
      const yBit = scopeY + scopeH / 2 + bit * 14;
      if (px === 0) ctx.moveTo(scopeX + 8 + px, yBit);
      else {
        ctx.lineTo(scopeX + 8 + px, yBit);
        ctx.lineTo(scopeX + 8 + px + 14, yBit);
      }
    }
    ctx.stroke();

    texture.needsUpdate = true;
  };

  return { texture, update };
}

/** Procedural realistic network analyzer / terminal monitor screen texture */
export function createMonitorScreenTexture(accentHex: string, mode: 'desktop' | 'laptop' | 'oled'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = mode === 'oled' ? 256 : 512;
  canvas.height = mode === 'oled' ? 96 : 320;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'oled') {
    ctx.fillStyle = '#040812';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 88);
    ctx.fillStyle = accentHex;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('LINK UP 10GbE', 18, 38);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('CPU 18%  TEMP 39C', 18, 70);
  } else {
    ctx.fillStyle = '#06101e';
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = '#0f1c30';
    ctx.fillRect(0, 0, 512, 34);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(18, 17, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(34, 17, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(50, 17, 5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText(mode === 'desktop' ? 'https://osi-lab.edu — Live Packet Analyzer' : 'ssh admin@core-r1 — NetShell v4', 72, 22);

    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(14, 48, 484, 140);
    const rows = [
      '01  TCP  192.168.10.11 -> 10.20.0.50  [SYN] Seq=0',
      '02  TCP  10.20.0.50 -> 192.168.10.11  [SYN, ACK]',
      '03  TLS  Client Hello (TLSv1.3 AES-256-GCM)',
      '04  HTTP GET /index.html HTTP/2  [200 OK]',
      '05  DNS  Standard query A osi-lab.edu -> 93.184.216.34',
    ];
    rows.forEach((r, i) => {
      ctx.fillStyle = i % 2 === 0 ? accentHex : '#34d399';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(r, 24, 72 + i * 24);
    });

    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(14, 202, 484, 102);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= 460; x += 20) {
      const y = 265 - Math.sin(x * 0.05) * 26 - Math.cos(x * 0.11) * 14;
      if (x === 0) ctx.moveTo(26 + x, y);
      else ctx.lineTo(26 + x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural high-DPI brushed PCB circuit texture for OSI mainframe blades */
export function createCircuitPlateTexture(
  accentHex: string,
  layerNum: number,
  label: string,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, '#09101d');
  bgGrad.addColorStop(0.5, '#0f1a2d');
  bgGrad.addColorStop(1, '#070d18');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine copper/gold differential-pair micro-bus traces
  ctx.strokeStyle = `${accentHex}55`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 20; i++) {
    const y = 30 + i * 23;
    const bend = 92 + ((i * 59) % 210);
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(bend, y);
    ctx.lineTo(bend + 26, y + (i % 2 === 0 ? 14 : -14));
    ctx.lineTo(494, y + (i % 2 === 0 ? 14 : -14));
    ctx.stroke();

    // Gold plated via holes
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(bend, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090e1a';
    ctx.beginPath();
    ctx.arc(bend, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silkscreen IC footprint rectangles + pin headers
  ctx.strokeStyle = 'rgba(226,232,240,0.24)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 472, 472);
  ctx.strokeRect(36, 92, 128, 86);
  ctx.strokeRect(348, 326, 128, 128);

  // Precision silkscreen legend
  ctx.fillStyle = accentHex;
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(`L${layerNum}`, 34, 60);
  ctx.font = '600 21px "Outfit", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`${label.toUpperCase()} PCB REV 4.2`, 84, 59);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

/** Crisp front edge rack-blade nameplate texture */
export function createFrontLabelTexture(
  badge: string,
  title: string,
  subtext: string,
  accentHex: string,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, 96);
  g.addColorStop(0, '#162135');
  g.addColorStop(0.5, '#0d1526');
  g.addColorStop(1, '#080e1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 96);

  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < 96; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 90, 96);

  ctx.fillStyle = '#050811';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, 45, 50);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 29px "Outfit", sans-serif';
  ctx.fillText(title, 110, 35);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(subtext, 110, 70);

  // Miniature front diagnostic honeycomb intake slots
  ctx.fillStyle = '#04070e';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(412 + i * 14, 20, 8, 56);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

/** Floating sprite text label for 3D network devices */
export function createDeviceSprite(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(6, 10, 19, 0.92)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(6, 6, 308, 84, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 25px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 160, 40);

  ctx.fillStyle = accentHex;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 160, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.1, 0.63, 1);
  return sprite;
}
