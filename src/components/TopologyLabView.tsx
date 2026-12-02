import React, { useMemo, useState } from 'react';
import {
  CableKind,
  DeviceKind,
  LanguageMode,
  TopologyDevice,
  TopologyLink,
  TopologyPreset,
} from '../types/osi';
import { TopologyScene } from '../three/TopologyScene';
import { findTopologyPath, getDeviceOsiLayers, randomMac } from '../utils/networkMath';
import { Plus, Link2, Send, Trash2, Power, Unlink } from 'lucide-react';

interface TopologyLabViewProps {
  language: LanguageMode;
  dark: boolean;
  onTopologyTested: (preset: TopologyPreset) => void;
}

function buildPreset(preset: TopologyPreset): {
  devices: TopologyDevice[];
  links: TopologyLink[];
  summary: string;
} {
  if (preset === 'bus') {
    return {
      summary: 'Bus Topology — All nodes share a single linear backbone coaxial/Ethernet segment (L1–L2).',
      devices: [
        { id: 'd1', label: 'PC-1', kind: 'desktop', ip: '192.168.1.11', subnet: '255.255.255.0', mac: '02:1A:4F:01:00:01', x: -4.2, z: 0, online: true },
        { id: 'd2', label: 'Hub-A', kind: 'hub', ip: 'N/A (L1)', subnet: '-', mac: 'N/A', x: -1.4, z: 0, online: true },
        { id: 'd3', label: 'Hub-B', kind: 'hub', ip: 'N/A (L1)', subnet: '-', mac: 'N/A', x: 1.4, z: 0, online: true },
        { id: 'd4', label: 'PC-2', kind: 'laptop', ip: '192.168.1.12', subnet: '255.255.255.0', mac: '02:1A:4F:01:00:02', x: 4.2, z: 0, online: true },
        { id: 'd5', label: 'Server-1', kind: 'server', ip: '192.168.1.50', subnet: '255.255.255.0', mac: '02:1A:4F:01:00:50', x: -1.4, z: 2.3, online: true },
      ],
      links: [
        { id: 'l1', from: 'd1', to: 'd2', cable: 'ethernet', active: true },
        { id: 'l2', from: 'd2', to: 'd3', cable: 'ethernet', active: true },
        { id: 'l3', from: 'd3', to: 'd4', cable: 'ethernet', active: true },
        { id: 'l4', from: 'd2', to: 'd5', cable: 'ethernet', active: true },
      ],
    };
  }
  if (preset === 'ring') {
    return {
      summary: 'Ring Topology — Devices connect in a closed loop; traffic can route clockwise or counter-clockwise.',
      devices: [
        { id: 'r1', label: 'Router-1', kind: 'router', ip: '10.1.0.1', subnet: '255.255.255.0', mac: '02:1A:4F:02:00:01', x: 0, z: -2.8, online: true },
        { id: 'r2', label: 'Switch-2', kind: 'switch', ip: '10.1.0.2', subnet: '255.255.255.0', mac: '02:1A:4F:02:00:02', x: 3.1, z: 0, online: true },
        { id: 'r3', label: 'PC-South', kind: 'desktop', ip: '10.1.0.10', subnet: '255.255.255.0', mac: '02:1A:4F:02:00:10', x: 0, z: 2.8, online: true },
        { id: 'r4', label: 'Server-West', kind: 'server', ip: '10.1.0.20', subnet: '255.255.255.0', mac: '02:1A:4F:02:00:20', x: -3.1, z: 0, online: true },
      ],
      links: [
        { id: 'rl1', from: 'r1', to: 'r2', cable: 'fiber', active: true },
        { id: 'rl2', from: 'r2', to: 'r3', cable: 'fiber', active: true },
        { id: 'rl3', from: 'r3', to: 'r4', cable: 'fiber', active: true },
        { id: 'rl4', from: 'r4', to: 'r1', cable: 'fiber', active: true },
      ],
    };
  }
  if (preset === 'mesh') {
    return {
      summary: 'Full Mesh Topology — Redundant fiber links between every core node for zero single point of failure.',
      devices: [
        { id: 'm1', label: 'Core-R1', kind: 'router', ip: '172.16.0.1', subnet: '255.255.0.0', mac: '02:1A:4F:03:00:01', x: -2.7, z: -2.2, online: true },
        { id: 'm2', label: 'Core-R2', kind: 'router', ip: '172.16.0.2', subnet: '255.255.0.0', mac: '02:1A:4F:03:00:02', x: 2.7, z: -2.2, online: true },
        { id: 'm3', label: 'Core-R3', kind: 'router', ip: '172.16.0.3', subnet: '255.255.0.0', mac: '02:1A:4F:03:00:03', x: 2.7, z: 2.2, online: true },
        { id: 'm4', label: 'Data-Srv', kind: 'server', ip: '172.16.0.10', subnet: '255.255.0.0', mac: '02:1A:4F:03:00:10', x: -2.7, z: 2.2, online: true },
      ],
      links: [
        { id: 'ml1', from: 'm1', to: 'm2', cable: 'fiber', active: true },
        { id: 'ml2', from: 'm2', to: 'm3', cable: 'fiber', active: true },
        { id: 'ml3', from: 'm3', to: 'm4', cable: 'fiber', active: true },
        { id: 'ml4', from: 'm4', to: 'm1', cable: 'fiber', active: true },
        { id: 'ml5', from: 'm1', to: 'm3', cable: 'fiber', active: true },
        { id: 'ml6', from: 'm2', to: 'm4', cable: 'fiber', active: true },
      ],
    };
  }
  if (preset === 'tree') {
    return {
      summary: 'Tree (Hierarchical) Topology — Core Router feeds Distribution Switches and Access End-Devices.',
      devices: [
        { id: 't1', label: 'Core-Router', kind: 'router', ip: '10.0.0.1', subnet: '255.255.255.0', mac: '02:1A:4F:04:00:01', x: 0, z: -3.0, online: true },
        { id: 't2', label: 'Switch-A', kind: 'switch', ip: '10.0.1.1', subnet: '255.255.255.0', mac: '02:1A:4F:04:00:02', x: -2.6, z: -0.4, online: true },
        { id: 't3', label: 'Switch-B', kind: 'switch', ip: '10.0.2.1', subnet: '255.255.255.0', mac: '02:1A:4F:04:00:03', x: 2.6, z: -0.4, online: true },
        { id: 't4', label: 'PC-A1', kind: 'desktop', ip: '10.0.1.11', subnet: '255.255.255.0', mac: '02:1A:4F:04:00:11', x: -3.9, z: 2.4, online: true },
        { id: 't5', label: 'Laptop-A2', kind: 'laptop', ip: '10.0.1.12', subnet: '255.255.255.0', mac: '02:1A:4F:04:00:12', x: -1.3, z: 2.4, online: true },
        { id: 't6', label: 'Server-B1', kind: 'server', ip: '10.0.2.50', subnet: '255.255.255.0', mac: '02:1A:4F:04:00:50', x: 2.6, z: 2.4, online: true },
      ],
      links: [
        { id: 'tl1', from: 't1', to: 't2', cable: 'fiber', active: true },
        { id: 'tl2', from: 't1', to: 't3', cable: 'fiber', active: true },
        { id: 'tl3', from: 't2', to: 't4', cable: 'ethernet', active: true },
        { id: 'tl4', from: 't2', to: 't5', cable: 'ethernet', active: true },
        { id: 'tl5', from: 't3', to: 't6', cable: 'fiber', active: true },
      ],
    };
  }
  if (preset === 'hybrid') {
    return {
      summary: 'Hybrid Enterprise Topology — Combines wired Star LAN, Fiber Router Uplink, and Wireless AP wing.',
      devices: [
        { id: 'h1', label: 'Edge-Router', kind: 'router', ip: '192.168.10.1', subnet: '255.255.255.0', mac: '02:1A:4F:05:00:01', x: 0, z: -2.7, online: true },
        { id: 'h2', label: 'LAN-Switch', kind: 'switch', ip: '192.168.10.2', subnet: '255.255.255.0', mac: '02:1A:4F:05:00:02', x: -2.4, z: 0.2, online: true },
        { id: 'h3', label: 'WiFi-AP', kind: 'wap', ip: '192.168.10.3', subnet: '255.255.255.0', mac: '02:1A:4F:05:00:03', x: 2.4, z: 0.2, online: true },
        { id: 'h4', label: 'Workstation', kind: 'desktop', ip: '192.168.10.21', subnet: '255.255.255.0', mac: '02:1A:4F:05:00:21', x: -3.6, z: 2.6, online: true },
        { id: 'h5', label: 'App-Server', kind: 'server', ip: '192.168.10.50', subnet: '255.255.255.0', mac: '02:1A:4F:05:00:50', x: -1.1, z: 2.6, online: true },
        { id: 'h6', label: 'WiFi-Laptop', kind: 'laptop', ip: '192.168.10.35', subnet: '255.255.255.0', mac: '02:1A:4F:05:00:35', x: 3.3, z: 2.6, online: true },
      ],
      links: [
        { id: 'hl1', from: 'h1', to: 'h2', cable: 'fiber', active: true },
        { id: 'hl2', from: 'h1', to: 'h3', cable: 'ethernet', active: true },
        { id: 'hl3', from: 'h2', to: 'h4', cable: 'ethernet', active: true },
        { id: 'hl4', from: 'h2', to: 'h5', cable: 'fiber', active: true },
        { id: 'hl5', from: 'h3', to: 'h6', cable: 'wireless', active: true },
      ],
    };
  }
  // Default: STAR
  return {
    summary: 'Star Topology — Every host connects via dedicated Ethernet/Fiber to a central Layer-2 Switch.',
    devices: [
      { id: 's0', label: 'Core-Switch', kind: 'switch', ip: '192.168.10.2', subnet: '255.255.255.0', mac: '02:1A:4F:00:00:02', x: 0, z: 0, online: true },
      { id: 's1', label: 'PC-Alpha', kind: 'desktop', ip: '192.168.10.11', subnet: '255.255.255.0', mac: '02:1A:4F:00:00:11', x: -3.2, z: 2.0, online: true },
      { id: 's2', label: 'Laptop-Beta', kind: 'laptop', ip: '192.168.10.12', subnet: '255.255.255.0', mac: '02:1A:4F:00:00:12', x: 3.2, z: 2.0, online: true },
      { id: 's3', label: 'Web-Server', kind: 'server', ip: '192.168.10.50', subnet: '255.255.255.0', mac: '02:1A:4F:00:00:50', x: 3.0, z: -2.2, online: true },
      { id: 's4', label: 'Gateway-R1', kind: 'router', ip: '192.168.10.1', subnet: '255.255.255.0', mac: '02:1A:4F:00:00:01', x: -3.0, z: -2.2, online: true },
    ],
    links: [
      { id: 'sl1', from: 's0', to: 's1', cable: 'ethernet', active: true },
      { id: 'sl2', from: 's0', to: 's2', cable: 'ethernet', active: true },
      { id: 'sl3', from: 's0', to: 's3', cable: 'fiber', active: true },
      { id: 'sl4', from: 's0', to: 's4', cable: 'fiber', active: true },
    ],
  };
}

export const TopologyLabView: React.FC<TopologyLabViewProps> = ({
  dark,
  onTopologyTested,
}) => {
  const initial = useMemo(() => buildPreset('star'), []);
  const [preset, setPreset] = useState<TopologyPreset>('star');
  const [devices, setDevices] = useState<TopologyDevice[]>(initial.devices);
  const [links, setLinks] = useState<TopologyLink[]>(initial.links);
  const [summary, setSummary] = useState(initial.summary);
  const [selectedId, setSelectedId] = useState<string | null>(initial.devices[1].id);

  // Add device / link controls
  const [newKind, setNewKind] = useState<DeviceKind>('desktop');
  const [connectTargetId, setConnectTargetId] = useState<string>(initial.devices[0].id);
  const [connectCable, setConnectCable] = useState<CableKind>('ethernet');

  // Packet transmission state
  const [srcId, setSrcId] = useState<string>(initial.devices[1].id);
  const [dstId, setDstId] = useState<string>(initial.devices[3].id);
  const [activePathIds, setActivePathIds] = useState<string[]>([]);
  const [packetTriggerId, setPacketTriggerId] = useState(0);
  const [txStatus, setTxStatus] = useState<string>('Select Source & Destination and click Send Packet.');

  const loadPreset = (p: TopologyPreset) => {
    const built = buildPreset(p);
    setPreset(p);
    setDevices(built.devices);
    setLinks(built.links);
    setSummary(built.summary);
    setSelectedId(built.devices[0]?.id || null);
    setSrcId(built.devices[0]?.id || '');
    setDstId(built.devices[built.devices.length - 1]?.id || '');
    setConnectTargetId(built.devices[0]?.id || '');
    setActivePathIds([]);
    setTxStatus(`Loaded ${p.toUpperCase()} topology. Ready to transmit.`);
    onTopologyTested(p);
  };

  const selectedDevice = devices.find((d) => d.id === selectedId) || null;

  const updateSelected = (patch: Partial<TopologyDevice>) => {
    if (!selectedId) return;
    setDevices((prev) => prev.map((d) => (d.id === selectedId ? { ...d, ...patch } : d)));
  };

  const addDevice = () => {
    const idx = devices.length + 1;
    const angle = (idx * 1.15) % (Math.PI * 2);
    const id = `custom-${Date.now()}`;
    const dev: TopologyDevice = {
      id,
      label: `${newKind.toUpperCase()}-${idx}`,
      kind: newKind,
      ip: `192.168.10.${20 + idx}`,
      subnet: '255.255.255.0',
      mac: randomMac(idx),
      x: +(Math.cos(angle) * 3.8).toFixed(1),
      z: +(Math.sin(angle) * 2.8).toFixed(1),
      online: true,
    };
    setDevices((prev) => [...prev, dev]);
    setSelectedId(id);
    if (devices[0]) {
      setLinks((prev) => [
        ...prev,
        {
          id: `lnk-${Date.now()}`,
          from: id,
          to: devices[0].id,
          cable: newKind === 'wap' ? 'wireless' : 'ethernet',
          active: true,
        },
      ]);
    }
  };

  const addLink = () => {
    if (!selectedId || !connectTargetId || selectedId === connectTargetId) return;
    const exists = links.some(
      (l) =>
        (l.from === selectedId && l.to === connectTargetId) ||
        (l.from === connectTargetId && l.to === selectedId)
    );
    if (exists) return;
    setLinks((prev) => [
      ...prev,
      {
        id: `lnk-${Date.now()}`,
        from: selectedId,
        to: connectTargetId,
        cable: connectCable,
        active: true,
      },
    ]);
  };

  const sendPacket = () => {
    const res = findTopologyPath(devices, links, srcId, dstId);
    if (!res.reachable) {
      setActivePathIds([]);
      setTxStatus(`Delivery Failed: ${res.reason}`);
      return;
    }
    setActivePathIds(res.pathIds);
    setPacketTriggerId((v) => v + 1);
    onTopologyTested(preset);
    const devMap = new Map(devices.map((d) => [d.id, d]));
    const hopSummary = res.pathIds
      .map((id) => {
        const d = devMap.get(id)!;
        const layers = getDeviceOsiLayers(d.kind);
        return `${d.label} (L1–L${layers[layers.length - 1]})`;
      })
      .join(' → ');
    setTxStatus(`Packet Routed Successfully: ${hopSummary}`);
  };

  return (
    <div className="space-y-5">
      {/* Preset Topology Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['star', 'bus', 'ring', 'mesh', 'tree', 'hybrid'] as TopologyPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => loadPreset(p)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                preset === p
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={newKind}
            onChange={(e) => setNewKind(e.target.value as DeviceKind)}
            aria-label="New device type"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="desktop">Desktop PC</option>
            <option value="laptop">Laptop</option>
            <option value="server">Server</option>
            <option value="router">Router</option>
            <option value="switch">Switch</option>
            <option value="hub">Hub</option>
            <option value="wap">Wireless AP</option>
          </select>
          <button
            type="button"
            onClick={addDevice}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Add Device
          </button>
        </div>
      </div>

      {/* Main 3D Stage + Right Inspector */}
      <div className="grid xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          <TopologyScene
            devices={devices}
            links={links}
            selectedDeviceId={selectedId}
            onSelectDevice={setSelectedId}
            activePathIds={activePathIds}
            packetTriggerId={packetTriggerId}
            dark={dark}
          />

          {/* Packet Transmission Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4 space-y-3">
            <div className="text-xs text-slate-500">{summary}</div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={srcId}
                onChange={(e) => setSrcId(e.target.value)}
                aria-label="Source device"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    From: {d.label} ({d.ip})
                  </option>
                ))}
              </select>
              <select
                value={dstId}
                onChange={(e) => setDstId(e.target.value)}
                aria-label="Destination device"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    To: {d.label} ({d.ip})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={sendPacket}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send Data Packet
              </button>
            </div>
            <div className="rounded-lg px-3 py-2 bg-slate-950 text-emerald-300 text-xs font-mono">
              {txStatus}
            </div>
          </div>
        </div>

        {/* Selected Device Configurator & Cable Manager */}
        <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4 space-y-4">
          {selectedDevice ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    {selectedDevice.label}
                  </h3>
                  <div className="text-xs font-mono text-slate-500">
                    {selectedDevice.kind.toUpperCase()} · OSI Layers: L1–L
                    {getDeviceOsiLayers(selectedDevice.kind).slice(-1)[0]}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateSelected({ online: !selectedDevice.online })}
                    className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      selectedDevice.online
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                    title="Toggle power / disconnect device"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={devices.length <= 2}
                    onClick={() => {
                      const remId = selectedDevice.id;
                      setDevices((prev) => prev.filter((d) => d.id !== remId));
                      setLinks((prev) => prev.filter((l) => l.from !== remId && l.to !== remId));
                      setSelectedId(devices.find((d) => d.id !== remId)?.id || null);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-rose-500 hover:bg-rose-600 hover:text-white disabled:opacity-30 cursor-pointer"
                    title="Remove device"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="text-slate-500 block mb-1">Device Label</label>
                  <input
                    value={selectedDevice.label}
                    onChange={(e) => updateSelected({ label: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-500 block mb-1">IPv4 Address</label>
                    <input
                      value={selectedDevice.ip}
                      onChange={(e) => updateSelected({ ip: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block mb-1">MAC Address</label>
                    <input
                      value={selectedDevice.mac}
                      onChange={(e) => updateSelected({ mac: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                    />
                  </div>
                </div>

                {/* 3D Bench Position Sliders */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-slate-500 block">
                      Position X: <span className="font-mono tabular-nums">{selectedDevice.x}</span>
                    </label>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={0.2}
                      value={selectedDevice.x}
                      onChange={(e) => updateSelected({ x: Number(e.target.value) })}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block">
                      Position Z: <span className="font-mono tabular-nums">{selectedDevice.z}</span>
                    </label>
                    <input
                      type="range"
                      min={-4}
                      max={4}
                      step={0.2}
                      value={selectedDevice.z}
                      onChange={(e) => updateSelected({ z: Number(e.target.value) })}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                </div>

                {/* Connect Cable Tool */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">
                    Connect New Cable
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={connectTargetId}
                      onChange={(e) => setConnectTargetId(e.target.value)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1.5"
                    >
                      {devices
                        .filter((d) => d.id !== selectedDevice.id)
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                    </select>
                    <select
                      value={connectCable}
                      onChange={(e) => setConnectCable(e.target.value as CableKind)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1.5"
                    >
                      <option value="ethernet">Ethernet</option>
                      <option value="fiber">Fiber Optic</option>
                      <option value="wireless">Wireless RF</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addLink}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-cyan-600 text-white font-semibold cursor-pointer transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" /> Connect Cable
                  </button>
                </div>

                {/* Connected Links List (Disconnect / Reconnect) */}
                <div className="pt-2 space-y-1.5">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">
                    Active Links on {selectedDevice.label}
                  </div>
                  {links
                    .filter((l) => l.from === selectedDevice.id || l.to === selectedDevice.id)
                    .map((l) => {
                      const peerId = l.from === selectedDevice.id ? l.to : l.from;
                      const peer = devices.find((d) => d.id === peerId);
                      return (
                        <div
                          key={l.id}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        >
                          <span className="font-mono truncate">
                            {peer?.label} · {l.cable}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setLinks((prev) =>
                                  prev.map((x) => (x.id === l.id ? { ...x, active: !x.active } : x))
                                )
                              }
                              className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[11px] cursor-pointer"
                            >
                              {l.active ? 'Cut' : 'Heal'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setLinks((prev) => prev.filter((x) => x.id !== l.id))}
                              className="p-1 text-rose-500 hover:text-rose-400 cursor-pointer"
                              title="Remove link"
                            >
                              <Unlink className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">Click any 3D device on the bench to configure it.</p>
          )}
        </div>
      </div>
    </div>
  );
};
