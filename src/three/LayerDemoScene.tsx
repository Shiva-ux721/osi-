import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createDeviceSprite, createStudioScene } from './engine';
import { animateHardwareGroup, buildHardwareDeviceMesh } from './hardwareModels';

export interface LayerDemoParams {
  // L7
  l7Mode?: 'http' | 'https' | 'dns' | 'email';
  // L6
  l6Encrypted?: boolean;
  l6Compressed?: boolean;
  // L5
  l5State?: 'closed' | 'open' | 'paused';
  l5Checkpoints?: number;
  // L4
  l4Protocol?: 'tcp' | 'udp';
  l4PacketLoss?: boolean;
  // L3
  l3Route?: 'direct' | 'alternate';
  l3TtlExpired?: boolean;
  // L2
  l2Mode?: 'unicast' | 'broadcast' | 'vlan';
  // L1
  l1Medium?: 'copper' | 'fiber' | 'wireless';
  l1Distance?: number; // 0..100
}

interface LayerDemoSceneProps {
  layerId: number;
  dark: boolean;
  params: LayerDemoParams;
}

export const LayerDemoScene: React.FC<LayerDemoSceneProps> = ({
  layerId,
  dark,
  params,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const studio = createStudioScene(mountEl, {
      dark,
      fov: 42,
      cameraPos: [0, 3.8, 8.2],
      groundY: -1.1,
    });
    const { scene, camera, renderer, isSoftwareGl } = studio;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 4.5;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0.3, 0);

    const animatables: ((elapsed: number, delta: number) => void)[] = [];

    const addLinkBeam = (a: THREE.Vector3, b: THREE.Vector3, color: number, radius = 0.035) => {
      const curve = new THREE.LineCurve3(a, b);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 8, radius, 8, false),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.65,
        })
      );
      scene.add(mesh);
      return mesh;
    };

    if (layerId === 7) {
      // APPLICATION LAYER: Browser PC <-> DNS Resolver <-> Web/Mail Server
      const pc = buildHardwareDeviceMesh('desktop', 0x38bdf8, true);
      pc.position.set(-3.2, -1.1, 0.3);
      pc.rotation.y = 0.4;
      scene.add(pc);
      const pcLbl = createDeviceSprite('Browser / Mail', 'Client Host', '#38BDF8');
      pcLbl.position.set(-3.2, 0.65, 0.3);
      scene.add(pcLbl);

      const dns = buildHardwareDeviceMesh('router', 0x818cf8, true);
      dns.position.set(0, -1.1, -1.6);
      scene.add(dns);
      const dnsLbl = createDeviceSprite('DNS Server', 'UDP/53', '#818CF8');
      dnsLbl.position.set(0, 0.55, -1.6);
      scene.add(dnsLbl);

      const srv = buildHardwareDeviceMesh('server', 0x34d399, true);
      srv.position.set(3.2, -1.1, 0.3);
      srv.rotation.y = -0.35;
      scene.add(srv);
      const srvLbl = createDeviceSprite('Web / Mail Server', 'HTTP/S · SMTP', '#34D399');
      srvLbl.position.set(3.2, 1.0, 0.3);
      scene.add(srvLbl);

      const pA = new THREE.Vector3(-2.6, -0.3, 0.2);
      const pDns = new THREE.Vector3(0, -0.5, -1.4);
      const pSrv = new THREE.Vector3(2.6, -0.2, 0.2);
      addLinkBeam(pA, pDns, 0x818cf8);
      addLinkBeam(pA, pSrv, 0x38bdf8);
      addLinkBeam(pDns, pSrv, 0x34d399, 0.02);

      const reqPkt = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.22, 0.28),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.4,
        })
      );
      scene.add(reqPkt);

      const shieldRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.03, 8, 20),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x34d399,
          emissiveIntensity: 1.3,
        })
      );
      reqPkt.add(shieldRing);

      animatables.push((elapsed) => {
        const mode = paramsRef.current.l7Mode || 'https';
        const t = (elapsed * 0.45) % 1;
        shieldRing.visible = mode === 'https';
        reqPkt.rotation.y = elapsed * 2.2;
        if (mode === 'dns') {
          if (t < 0.5) reqPkt.position.lerpVectors(pA, pDns, t * 2);
          else reqPkt.position.lerpVectors(pDns, pA, (t - 0.5) * 2);
        } else {
          if (t < 0.5) reqPkt.position.lerpVectors(pA, pSrv, t * 2);
          else reqPkt.position.lerpVectors(pSrv, pA, (t - 0.5) * 2);
        }
        reqPkt.position.y += Math.sin(t * Math.PI * 2) * 0.25 + 0.15;
      });
    } else if (layerId === 6) {
      // PRESENTATION LAYER: Raw -> Encode -> Compress -> Encrypt -> Decrypt Pipeline
      const stages = [
        { x: -3.2, title: 'Raw Data', sub: 'Plaintext', col: 0x38bdf8, hex: '#38BDF8' },
        { x: -1.1, title: 'UTF-8 / Compress', sub: 'GZIP / JPEG', col: 0x818cf8, hex: '#818CF8' },
        { x: 1.1, title: 'TLS Encrypt', sub: 'Ciphertext', col: 0xa78bfa, hex: '#A78BFA' },
        { x: 3.2, title: 'Decrypt', sub: 'Restored', col: 0x34d399, hex: '#34D399' },
      ];
      stages.forEach((st) => {
        const gate = new THREE.Mesh(
          new THREE.TorusGeometry(0.72, 0.07, 12, 28),
          new THREE.MeshStandardMaterial({
            color: st.col,
            emissive: st.col,
            emissiveIntensity: 0.75,
            metalness: 0.5,
            roughness: 0.25,
          })
        );
        gate.position.set(st.x, 0.1, 0);
        gate.rotation.y = Math.PI / 2;
        scene.add(gate);
        const sp = createDeviceSprite(st.title, st.sub, st.hex);
        sp.position.set(st.x, 1.35, 0);
        scene.add(sp);
      });

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.08, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })
      );
      rail.position.set(0, -0.75, 0);
      scene.add(rail);

      const payloadCube = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.65, 0.65),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.9,
          roughness: 0.2,
          metalness: 0.3,
        })
      );
      scene.add(payloadCube);

      const tlsCage = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.54, 0),
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          emissive: 0xa78bfa,
          emissiveIntensity: 0.9,
          wireframe: true,
        })
      );
      payloadCube.add(tlsCage);

      animatables.push((elapsed) => {
        const t = (elapsed * 0.24) % 1;
        const x = THREE.MathUtils.lerp(-3.6, 3.6, t);
        payloadCube.position.set(x, 0.1, 0);
        payloadCube.rotation.y = elapsed * 1.4;

        const compressOn = paramsRef.current.l6Compressed ?? true;
        const encryptOn = paramsRef.current.l6Encrypted ?? true;
        const inCompressedZone = x > -1.1 && x < 3.1 && compressOn;
        const inEncryptedZone = x > 1.1 && x < 3.1 && encryptOn;
        const targetScale = inCompressedZone ? 0.58 : 1.0;
        payloadCube.scale.setScalar(THREE.MathUtils.lerp(payloadCube.scale.x, targetScale, 0.15));
        tlsCage.visible = inEncryptedZone;
      });
    } else if (layerId === 5) {
      // SESSION LAYER: Dual Hosts + Session Tunnel + Checkpoint Rings
      const hostA = buildHardwareDeviceMesh('laptop', 0xa78bfa, true);
      hostA.position.set(-3.3, -1.1, 0);
      hostA.rotation.y = 0.5;
      scene.add(hostA);
      const lA = createDeviceSprite('Host A', 'Session Initiator', '#A78BFA');
      lA.position.set(-3.3, 0.55, 0);
      scene.add(lA);

      const hostB = buildHardwareDeviceMesh('server', 0x38bdf8, true);
      hostB.position.set(3.3, -1.1, 0);
      hostB.rotation.y = -0.4;
      scene.add(hostB);
      const lB = createDeviceSprite('Host B', 'Session Peer', '#38BDF8');
      lB.position.set(3.3, 0.95, 0);
      scene.add(lB);

      const tunnelMat = new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0xa78bfa,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.28,
        roughness: 0.15,
      });
      const tunnel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 5.2, 20, 1, true),
        tunnelMat
      );
      tunnel.rotation.z = Math.PI / 2;
      tunnel.position.set(0, -0.2, 0);
      scene.add(tunnel);

      const checkpointRings: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.52, 0.045, 10, 24),
          new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x34d399,
            emissiveIntensity: 1.2,
          })
        );
        ring.rotation.y = Math.PI / 2;
        ring.position.set(-1.8 + i * 1.2, -0.2, 0);
        scene.add(ring);
        checkpointRings.push(ring);
      }

      const tokenA = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
      );
      const tokenB = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 1.5 })
      );
      scene.add(tokenA, tokenB);

      let flowT = 0;
      animatables.push((_elapsed, delta) => {
        const st = paramsRef.current.l5State || 'open';
        const cps = paramsRef.current.l5Checkpoints ?? 3;
        tunnel.visible = st !== 'closed';
        tunnelMat.color.setHex(st === 'paused' ? 0xf59e0b : 0xa78bfa);
        tunnelMat.emissive.setHex(st === 'paused' ? 0xf59e0b : 0xa78bfa);

        checkpointRings.forEach((r, idx) => {
          r.visible = st !== 'closed' && idx < cps;
        });

        tokenA.visible = st !== 'closed';
        tokenB.visible = st !== 'closed';
        if (st === 'open') flowT += delta * 0.55;
        const p1 = flowT % 1;
        const p2 = (flowT + 0.5) % 1;
        tokenA.position.set(THREE.MathUtils.lerp(-2.5, 2.5, p1), -0.05, 0.14);
        tokenB.position.set(THREE.MathUtils.lerp(2.5, -2.5, p2), -0.35, -0.14);
      });
    } else if (layerId === 4) {
      // TRANSPORT LAYER: Segmentation + TCP ACK/Retransmission vs UDP Stream
      const sender = buildHardwareDeviceMesh('desktop', 0x34d399, true);
      sender.position.set(-3.4, -1.1, 0);
      sender.rotation.y = 0.45;
      scene.add(sender);
      const sLbl = createDeviceSprite('Sender Port 51420', 'Segmentation', '#34D399');
      sLbl.position.set(-3.4, 0.65, 0);
      scene.add(sLbl);

      const receiver = buildHardwareDeviceMesh('server', 0x38bdf8, true);
      receiver.position.set(3.4, -1.1, 0);
      receiver.rotation.y = -0.35;
      scene.add(receiver);
      const rLbl = createDeviceSprite('Receiver Port 443', 'Reassembly', '#38BDF8');
      rLbl.position.set(3.4, 1.0, 0);
      scene.add(rLbl);

      addLinkBeam(new THREE.Vector3(-2.6, -0.1, 0), new THREE.Vector3(2.6, -0.1, 0), 0x34d399);
      addLinkBeam(new THREE.Vector3(-2.6, -0.6, 0), new THREE.Vector3(2.6, -0.6, 0), 0x38bdf8, 0.02);

      const segs: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.24, 0.26),
          new THREE.MeshStandardMaterial({
            color: i === 2 ? 0xf59e0b : 0x34d399,
            emissive: i === 2 ? 0xf59e0b : 0x34d399,
            emissiveIntensity: 1.1,
          })
        );
        scene.add(seg);
        segs.push(seg);
      }

      const ackBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.6 })
      );
      scene.add(ackBall);

      animatables.push((elapsed) => {
        const proto = paramsRef.current.l4Protocol || 'tcp';
        const loss = paramsRef.current.l4PacketLoss ?? false;
        const speed = proto === 'udp' ? 0.55 : 0.34;

        segs.forEach((seg, idx) => {
          const t = (elapsed * speed + idx * 0.25) % 1;
          const x = THREE.MathUtils.lerp(-2.5, 2.5, t);
          // Simulate segment #2 dropping mid-flight when loss enabled
          if (loss && idx === 2 && t > 0.45 && t < 0.72) {
            seg.position.set(x, -0.1 - (t - 0.45) * 3.5, 0.35);
          } else {
            seg.position.set(x, -0.1, 0);
          }
        });

        ackBall.visible = proto === 'tcp';
        const ackT = (elapsed * 0.42) % 1;
        ackBall.position.set(THREE.MathUtils.lerp(2.5, -2.5, ackT), -0.6, 0);
      });
    } else if (layerId === 3) {
      // NETWORK LAYER: Multi-Router Mesh with Direct & Alternate Paths + TTL Hop
      const coords = {
        src: new THREE.Vector3(-3.6, -1.1, 0.6),
        r1: new THREE.Vector3(-1.3, -1.1, 0.6),
        r2: new THREE.Vector3(1.3, -1.1, 0.6),
        r3: new THREE.Vector3(0, -1.1, -1.9),
        dst: new THREE.Vector3(3.6, -1.1, 0.6),
      };

      const pc = buildHardwareDeviceMesh('desktop', 0x38bdf8, true);
      pc.position.copy(coords.src);
      scene.add(pc);
      const dstSrv = buildHardwareDeviceMesh('server', 0x34d399, true);
      dstSrv.position.copy(coords.dst);
      scene.add(dstSrv);

      const r1 = buildHardwareDeviceMesh('router', 0xf59e0b, true);
      r1.position.copy(coords.r1);
      const r2 = buildHardwareDeviceMesh('router', 0xf59e0b, true);
      r2.position.copy(coords.r2);
      const r3 = buildHardwareDeviceMesh('router', 0xa78bfa, true);
      r3.position.copy(coords.r3);
      scene.add(r1, r2, r3);

      const labels: [THREE.Vector3, string, string, string][] = [
        [coords.src, 'Subnet A', '192.168.1.10', '#38BDF8'],
        [coords.r1, 'Router R1', 'Hop 1 (Delhi)', '#F59E0B'],
        [coords.r2, 'Router R2', 'Hop 2 (Mumbai)', '#F59E0B'],
        [coords.r3, 'Router R3', 'Alt Route', '#A78BFA'],
        [coords.dst, 'Subnet B', '10.20.5.50', '#34D399'],
      ];
      labels.forEach(([pos, t, s, c]) => {
        const sp = createDeviceSprite(t, s, c);
        sp.position.set(pos.x, pos.y + 1.65, pos.z);
        scene.add(sp);
      });

      const lift = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.y + 0.35, v.z);
      addLinkBeam(lift(coords.src), lift(coords.r1), 0x38bdf8);
      addLinkBeam(lift(coords.r1), lift(coords.r2), 0xf59e0b);
      addLinkBeam(lift(coords.r1), lift(coords.r3), 0xa78bfa);
      addLinkBeam(lift(coords.r3), lift(coords.r2), 0xa78bfa);
      addLinkBeam(lift(coords.r2), lift(coords.dst), 0x34d399);

      const ipPkt = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.5,
        })
      );
      scene.add(ipPkt);

      animatables.push((elapsed) => {
        const alt = paramsRef.current.l3Route === 'alternate';
        const ttlDead = paramsRef.current.l3TtlExpired ?? false;
        const pts = alt
          ? [lift(coords.src), lift(coords.r1), lift(coords.r3), lift(coords.r2), lift(coords.dst)]
          : [lift(coords.src), lift(coords.r1), lift(coords.r2), lift(coords.dst)];
        const segCount = pts.length - 1;
        const rawT = (elapsed * 0.28) % 1;
        const maxProgress = ttlDead ? 0.36 : 1.0;
        const p = Math.min(rawT, maxProgress) * segCount;
        const idx = Math.min(Math.floor(p), segCount - 1);
        const frac = p - idx;
        ipPkt.position.lerpVectors(pts[idx], pts[idx + 1], frac);
        ipPkt.position.y += 0.25;
        ipPkt.rotation.y = elapsed * 2.5;
        const mat = ipPkt.material as THREE.MeshStandardMaterial;
        const expiredNow = ttlDead && rawT > 0.34;
        mat.color.setHex(expiredNow ? 0xef4444 : 0xf59e0b);
        mat.emissive.setHex(expiredNow ? 0xef4444 : 0xf59e0b);
      });
    } else if (layerId === 2) {
      // DATA LINK LAYER: Managed Switch + 4 Hosts + MAC Unicast / Broadcast / VLAN
      const sw = buildHardwareDeviceMesh('switch', 0xfb7185, true);
      sw.position.set(0, -1.1, 0);
      scene.add(sw);
      const swLbl = createDeviceSprite('L2 Switch', 'MAC CAM Table', '#FB7185');
      swLbl.position.set(0, 0.3, 0);
      scene.add(swLbl);

      const hostPositions = [
        { pos: new THREE.Vector3(-3.0, -1.1, 1.5), name: 'PC-A (VLAN 10)', mac: '02:1A:..:01', col: 0x38bdf8, hex: '#38BDF8' },
        { pos: new THREE.Vector3(3.0, -1.1, 1.5), name: 'PC-B (VLAN 10)', mac: '02:1A:..:02', col: 0x38bdf8, hex: '#38BDF8' },
        { pos: new THREE.Vector3(-3.0, -1.1, -1.7), name: 'PC-C (VLAN 20)', mac: '02:1A:..:03', col: 0xa78bfa, hex: '#A78BFA' },
        { pos: new THREE.Vector3(3.0, -1.1, -1.7), name: 'PC-D (VLAN 20)', mac: '02:1A:..:04', col: 0xa78bfa, hex: '#A78BFA' },
      ];

      const center = new THREE.Vector3(0, -0.85, 0);
      hostPositions.forEach((h) => {
        const pc = buildHardwareDeviceMesh('desktop', h.col, true);
        pc.position.copy(h.pos);
        pc.lookAt(0, -1.1, 0);
        scene.add(pc);
        const lbl = createDeviceSprite(h.name, h.mac, h.hex);
        lbl.position.set(h.pos.x, 0.55, h.pos.z);
        scene.add(lbl);
        addLinkBeam(new THREE.Vector3(h.pos.x, -0.85, h.pos.z), center, h.col);
      });

      const frames: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.16, 0.34),
          new THREE.MeshStandardMaterial({
            color: 0xfb7185,
            emissive: 0xfb7185,
            emissiveIntensity: 1.4,
          })
        );
        scene.add(f);
        frames.push(f);
      }

      animatables.push((elapsed) => {
        const mode = paramsRef.current.l2Mode || 'unicast';
        const t = (elapsed * 0.45) % 1;
        const pSrc = new THREE.Vector3(hostPositions[0].pos.x, -0.65, hostPositions[0].pos.z);
        const targets = [
          new THREE.Vector3(hostPositions[1].pos.x, -0.65, hostPositions[1].pos.z),
          new THREE.Vector3(hostPositions[2].pos.x, -0.65, hostPositions[2].pos.z),
          new THREE.Vector3(hostPositions[3].pos.x, -0.65, hostPositions[3].pos.z),
        ];

        frames.forEach((f, idx) => {
          if (t < 0.5) {
            f.visible = idx === 0;
            f.position.lerpVectors(pSrc, center, t * 2);
          } else {
            const subT = (t - 0.5) * 2;
            if (mode === 'unicast' || mode === 'vlan') {
              f.visible = idx === 0;
              f.position.lerpVectors(center, targets[0], subT);
            } else {
              f.visible = true;
              f.position.lerpVectors(center, targets[idx], subT);
            }
          }
        });
      });
    } else {
      // LAYER 1: PHYSICAL MEDIA (Copper Electrical, Optical Fiber Laser, Wireless RF Waves)
      const tx = buildHardwareDeviceMesh('switch', 0x22d3ee, true);
      tx.position.set(-3.4, -1.1, 0);
      tx.rotation.y = Math.PI / 2;
      scene.add(tx);
      const rx = buildHardwareDeviceMesh('switch', 0x34d399, true);
      rx.position.set(3.4, -1.1, 0);
      rx.rotation.y = -Math.PI / 2;
      scene.add(rx);

      const cableShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 6.2, 18, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0x0ea5e9,
          transparent: true,
          opacity: 0.25,
          roughness: 0.1,
          metalness: 0.2,
          side: THREE.DoubleSide,
        })
      );
      cableShell.rotation.z = Math.PI / 2;
      cableShell.position.set(0, -0.45, 0);
      scene.add(cableShell);

      // 28 signal pulse nodes forming live wave / bit stream
      const nodes: THREE.Mesh[] = [];
      const nodeGeo = new THREE.SphereGeometry(0.1, 10, 10);
      for (let i = 0; i < 28; i++) {
        const n = new THREE.Mesh(
          nodeGeo,
          new THREE.MeshStandardMaterial({
            color: 0x22d3ee,
            emissive: 0x22d3ee,
            emissiveIntensity: 1.5,
          })
        );
        scene.add(n);
        nodes.push(n);
      }

      const rfRings: THREE.Mesh[] = [];
      for (let r = 0; r < 5; r++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.45 + r * 0.25, 0.025, 8, 28),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x38bdf8,
            emissiveIntensity: 1.1,
            transparent: true,
            opacity: 0.65,
          })
        );
        ring.rotation.y = Math.PI / 2;
        scene.add(ring);
        rfRings.push(ring);
      }

      const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1];
      animatables.push((elapsed) => {
        const medium = paramsRef.current.l1Medium || 'fiber';
        const dist = paramsRef.current.l1Distance ?? 30;
        const attenFactor =
          medium === 'fiber' ? 0.12 : medium === 'copper' ? 0.68 : 0.85;

        cableShell.visible = medium !== 'wireless';
        (cableShell.material as THREE.MeshStandardMaterial).color.setHex(
          medium === 'copper' ? 0xd97706 : 0x22d3ee
        );

        rfRings.forEach((ring, idx) => {
          ring.visible = medium === 'wireless';
          const waveT = (elapsed * 0.5 + idx * 0.2) % 1;
          ring.position.set(THREE.MathUtils.lerp(-2.8, 2.8, waveT), -0.35, 0);
          const fade = Math.max(0.15, 1 - waveT * (dist / 100) * 0.8);
          ring.scale.setScalar(0.5 + waveT * 1.4);
          (ring.material as THREE.MeshStandardMaterial).opacity = fade * 0.7;
        });

        nodes.forEach((n, idx) => {
          const frac = idx / (nodes.length - 1);
          const x = THREE.MathUtils.lerp(-2.9, 2.9, frac);
          const decay = Math.max(0.18, 1 - frac * (dist / 100) * attenFactor);
          const bitVal = bits[(idx + Math.floor(elapsed * 6)) % bits.length];
          const mat = n.material as THREE.MeshStandardMaterial;

          if (medium === 'copper') {
            // Square digital electrical pulses
            const y = -0.45 + (bitVal ? 0.32 : -0.32) * decay;
            n.position.set(x, y, 0);
            mat.color.setHex(0xf59e0b);
            mat.emissive.setHex(0xf59e0b);
          } else if (medium === 'fiber') {
            // High-frequency crisp laser pulses bouncing via total internal reflection
            const y = -0.45 + Math.sin(idx * 0.9 - elapsed * 12) * 0.16 * decay;
            n.position.set(x, y, 0);
            mat.color.setHex(0x22d3ee);
            mat.emissive.setHex(0x22d3ee);
          } else {
            // Sinusoidal RF carrier wave
            const y = -0.45 + Math.sin(idx * 0.65 - elapsed * 9) * 0.55 * decay;
            n.position.set(x, y, 0);
            mat.color.setHex(0x818cf8);
            mat.emissive.setHex(0x818cf8);
          }
          n.scale.setScalar(0.65 + decay * 0.55);
        });
      });
    }

    studio.startLoop((delta, elapsed) => {
      animateHardwareGroup(scene, elapsed, delta);
      animatables.forEach((fn) => fn(elapsed, delta));
      controls.update();
    });

    return () => {
      controls.dispose();
      studio.dispose();
    };
  }, [layerId, dark]);

  return (
    <div className="relative w-full h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#EEF3F9] dark:bg-[#070B14]">
      <div ref={containerRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-white/95 dark:bg-[#0C1322]/95 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300">
        Interactive Layer {layerId} 3D Demonstration · Drag to orbit
      </div>
    </div>
  );
};
