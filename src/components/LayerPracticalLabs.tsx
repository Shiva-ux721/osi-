import React, { useMemo, useState } from 'react';
import {
  calculateSubnet,
  computeCrc32,
  decryptMessageHex,
  encryptMessageHex,
  isValidMac,
  runLengthCompress,
  textToAsciiCodes,
  textToBinary,
  textToHex,
} from '../utils/networkMath';
import { LayerDemoParams } from '../three/LayerDemoScene';
import { CheckCircle2, AlertTriangle, Lock, Unlock, Send, RefreshCw } from 'lucide-react';

interface LayerPracticalLabsProps {
  layerId: number;
  onExperimentRun: (layerId: number) => void;
  onSyncDemoParams: (patch: Partial<LayerDemoParams>) => void;
}

export const LayerPracticalLabs: React.FC<LayerPracticalLabsProps> = ({
  layerId,
  onExperimentRun,
  onSyncDemoParams,
}) => {
  // L7 state
  const [l7Tab, setL7Tab] = useState<'web' | 'dns' | 'email'>('web');
  const [urlProtocol, setUrlProtocol] = useState<'https' | 'http'>('https');
  const [dnsDomain, setDnsDomain] = useState('osi-lab.edu');
  const [dnsResult, setDnsResult] = useState<string | null>(null);
  const [mailTo, setMailTo] = useState('student@osi-lab.edu');
  const [mailBody, setMailBody] = useState('Hello from Layer 7 SMTP Lab!');
  const [mailLog, setMailLog] = useState<string[]>([]);

  // L6 state
  const [l6Input, setL6Input] = useState('HELLO OSI MODEL — नमस्ते');
  const [l6Key, setL6Key] = useState('LABKEY256');
  const [l6CompText, setL6CompText] = useState('AAAAAAABBBBBBBCCCCCCC111111111100000000');

  // L5 state
  const [sessionStatus, setSessionStatus] = useState<'closed' | 'open' | 'paused'>('closed');
  const [dialogMode, setDialogMode] = useState<'Full-Duplex' | 'Half-Duplex' | 'Simplex'>('Full-Duplex');
  const [checkpoints, setCheckpoints] = useState<string[]>([]);
  const [sessionLog, setSessionLog] = useState<string[]>([
    'Ready to establish a Layer 5 communication session.',
  ]);

  // L4 state
  const [l4Proto, setL4Proto] = useState<'tcp' | 'udp'>('tcp');
  const [destPort, setDestPort] = useState(443);
  const [lossPct, setLossPct] = useState(25);
  const [delayMs, setDelayMs] = useState(45);
  const [l4Events, setL4Events] = useState<string[]>([]);

  // L3 state
  const [ipInput, setIpInput] = useState('192.168.10.45');
  const [cidr, setCidr] = useState(24);
  const [pingTtl, setPingTtl] = useState(64);
  const [routeChoice, setRouteChoice] = useState<'direct' | 'alternate'>('direct');
  const [pingLog, setPingLog] = useState<string[]>([]);

  // L2 state
  const [srcMac, setSrcMac] = useState('02:1A:4F:00:00:01');
  const [dstMac, setDstMac] = useState('02:1A:4F:00:00:02');
  const [framePayload, setFramePayload] = useState('IPv4 Packet: HELLO');
  const [corruptBit, setCorruptBit] = useState(false);
  const [arpTargetIp, setArpTargetIp] = useState('192.168.10.20');
  const [arpLog, setArpLog] = useState<string[]>([]);

  // L1 state
  const [l1Text, setL1Text] = useState('OSI');
  const [l1Medium, setL1Medium] = useState<'copper' | 'fiber' | 'wireless'>('fiber');
  const [l1Distance, setL1Distance] = useState(40);
  const [l1Speed, setL1Speed] = useState(1000);
  const [l1Noise, setL1Noise] = useState(15);

  const l6EncryptedHex = useMemo(() => encryptMessageHex(l6Input, l6Key), [l6Input, l6Key]);
  const l6Decrypted = useMemo(() => decryptMessageHex(l6EncryptedHex, l6Key), [l6EncryptedHex, l6Key]);
  const l6CompStats = useMemo(() => runLengthCompress(l6CompText), [l6CompText]);
  const subnetInfo = useMemo(() => calculateSubnet(ipInput, cidr), [ipInput, cidr]);

  // L2 CRC-32 calculation
  const sentCrc = useMemo(
    () => computeCrc32(`${srcMac}|${dstMac}|0x0800|${framePayload}`),
    [srcMac, dstMac, framePayload]
  );
  const receivedPayload = corruptBit ? `${framePayload}!` : framePayload;
  const receivedCrc = useMemo(
    () => computeCrc32(`${srcMac}|${dstMac}|0x0800|${receivedPayload}`),
    [srcMac, dstMac, receivedPayload]
  );

  // L1 Binary & Waveform Points
  const l1Binary = useMemo(() => textToBinary(l1Text || 'A'), [l1Text]);
  const l1BitsArr = useMemo(
    () => l1Binary.replace(/\s+/g, '').slice(0, 24).split('').map(Number),
    [l1Binary]
  );

  const cardClass =
    'rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4';
  const inputClass =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500';
  const btnPrimary =
    'px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap';

  // ---------------- LAYER 7 ----------------
  if (layerId === 7) {
    const dnsMap: Record<string, string> = {
      'osi-lab.edu': '93.184.216.34 (A) · 2606:2800:220:1::248 (AAAA)',
      'example.com': '93.184.216.34 (A) · TTL 3600s',
      'google.com': '142.250.190.46 (A) · MX smtp.google.com',
      'iitb.ac.in': '103.21.124.10 (A) · Academic Network',
    };

    return (
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Layer 7 Practical Lab — Browser, DNS &amp; Email Simulator
          </h4>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(
              [
                ['web', 'HTTP vs HTTPS'],
                ['dns', 'DNS Lookup'],
                ['email', 'SMTP Email'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setL7Tab(k);
                  onSyncDemoParams({ l7Mode: k === 'web' ? urlProtocol : k === 'dns' ? 'dns' : 'email' });
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  l7Tab === k
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {l7Tab === 'web' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setUrlProtocol('https');
                  onSyncDemoParams({ l7Mode: 'https' });
                  onExperimentRun(7);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  urlProtocol === 'https'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Lock className="w-3.5 h-3.5" /> HTTPS (Port 443)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUrlProtocol('http');
                  onSyncDemoParams({ l7Mode: 'http' });
                  onExperimentRun(7);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  urlProtocol === 'http'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Unlock className="w-3.5 h-3.5" /> HTTP (Port 80)
              </button>
              <div className="flex-1 min-w-[200px] font-mono text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                {urlProtocol}://portal.osi-lab.edu/login
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <div className="font-sans font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Application Request
                </div>
                <pre className="whitespace-pre-wrap text-cyan-700 dark:text-cyan-300">
{`POST /login HTTP/1.1
Host: portal.osi-lab.edu
Content-Type: application/json

{"user":"ananya","pass":"NetLab#2026"}`}
                </pre>
              </div>
              <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <div className="font-sans font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Wire Capture (What an Attacker Sees)
                </div>
                {urlProtocol === 'https' ? (
                  <p className="text-emerald-600 dark:text-emerald-400 break-all">
                    TLS 1.3 Ciphertext: 9A 4F 11 C8 E7 03 8B 71 D4 5E 2C 90 F1 A2 7E 6B ... (Credentials Confidential)
                  </p>
                ) : (
                  <p className="text-rose-600 dark:text-rose-400 break-all">
                    EXPOSED PLAINTEXT: POST /login ... &quot;user&quot;:&quot;ananya&quot;,&quot;pass&quot;:&quot;NetLab#2026&quot;
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {l7Tab === 'dns' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                value={dnsDomain}
                onChange={(e) => setDnsDomain(e.target.value)}
                placeholder="Enter domain (e.g. osi-lab.edu)"
                className={`${inputClass} flex-1 min-w-[200px]`}
              />
              <button
                type="button"
                onClick={() => {
                  const key = dnsDomain.trim().toLowerCase();
                  const resolved =
                    dnsMap[key] ||
                    `203.0.113.${((key.length * 17) % 200) + 10} (Simulated A Record · TTL 300s)`;
                  setDnsResult(
                    `Query: ${key} (UDP/53) -> Recursive Resolver -> Root (.) -> TLD -> Authoritative\nAnswer: ${resolved}`
                  );
                  onSyncDemoParams({ l7Mode: 'dns' });
                  onExperimentRun(7);
                }}
                className={btnPrimary}
              >
                Run DNS Lookup
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {Object.keys(dnsMap).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDnsDomain(d)}
                  className="text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer font-mono"
                >
                  {d}
                </button>
              ))}
            </div>
            {dnsResult && (
              <pre className="rounded-lg p-3 bg-slate-950 text-emerald-400 text-xs font-mono whitespace-pre-wrap">
                {dnsResult}
              </pre>
            )}
          </div>
        )}

        {l7Tab === 'email' && (
          <div className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                value={mailTo}
                onChange={(e) => setMailTo(e.target.value)}
                className={inputClass}
                aria-label="Recipient email"
              />
              <input
                value={mailBody}
                onChange={(e) => setMailBody(e.target.value)}
                className={inputClass}
                aria-label="Email body"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setMailLog([
                  `1. [SMTP :587] HELO client.local -> 250 OK`,
                  `2. [SMTP :587] MAIL FROM:<lab@osi-lab.edu> -> RCPT TO:<${mailTo}>`,
                  `3. [SMTP :587] DATA "${mailBody}" -> 250 Queued`,
                  `4. [IMAP :993] Recipient mail client synchronizes message into INBOX.`,
                ]);
                onSyncDemoParams({ l7Mode: 'email' });
                onExperimentRun(7);
              }}
              className={`${btnPrimary} inline-flex items-center gap-1.5`}
            >
              <Send className="w-3.5 h-3.5" /> Send Simulated Email
            </button>
            {mailLog.length > 0 && (
              <div className="rounded-lg p-3 bg-slate-950 text-cyan-300 text-xs font-mono space-y-1">
                {mailLog.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ---------------- LAYER 6 ----------------
  if (layerId === 6) {
    return (
      <div className={cardClass}>
        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-3">
          Layer 6 Practical Lab — Encryption, Compression &amp; Character Encoding
        </h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Message (English / हिन्दी) &amp; Cipher Key
            </label>
            <input
              value={l6Input}
              onChange={(e) => {
                setL6Input(e.target.value);
                onExperimentRun(6);
              }}
              className={inputClass}
            />
            <input
              value={l6Key}
              onChange={(e) => {
                setL6Key(e.target.value);
                onSyncDemoParams({ l6Encrypted: true });
                onExperimentRun(6);
              }}
              placeholder="Secret Key"
              className={inputClass}
            />
            <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs font-mono">
              <div>
                <span className="text-slate-500">UTF-8 Hex: </span>
                <span className="text-cyan-600 dark:text-cyan-400 break-all">{textToHex(l6Input)}</span>
              </div>
              <div>
                <span className="text-slate-500">ASCII/Unicode Codes: </span>
                <span className="text-indigo-600 dark:text-indigo-400 break-all">{textToAsciiCodes(l6Input)}</span>
              </div>
              <div>
                <span className="text-slate-500">Encrypted Ciphertext: </span>
                <span className="text-purple-600 dark:text-purple-400 break-all">{l6EncryptedHex}</span>
              </div>
              <div>
                <span className="text-slate-500">Decrypted at Receiver: </span>
                <span className="text-emerald-600 dark:text-emerald-400">{l6Decrypted}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Data Compression Test (Try repeating characters)
            </label>
            <input
              value={l6CompText}
              onChange={(e) => {
                setL6CompText(e.target.value);
                onSyncDemoParams({ l6Compressed: true });
                onExperimentRun(6);
              }}
              className={inputClass}
            />
            <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500">Compressed Output: </span>
                <span className="text-emerald-600 dark:text-emerald-400 break-all">
                  {l6CompStats.compressed}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums">
                <div>
                  <div className="text-slate-500 font-sans">Original</div>
                  <div className="text-sm font-semibold">{l6CompStats.originalBytes} B</div>
                </div>
                <div>
                  <div className="text-slate-500 font-sans">Compressed</div>
                  <div className="text-sm font-semibold text-cyan-500">{l6CompStats.compressedBytes} B</div>
                </div>
                <div>
                  <div className="text-slate-500 font-sans">Saved</div>
                  <div className="text-sm font-semibold text-emerald-500">{l6CompStats.ratioPercent}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- LAYER 5 ----------------
  if (layerId === 5) {
    const pushSession = (msg: string) => {
      setSessionLog((prev) => [msg, ...prev].slice(0, 6));
      onExperimentRun(5);
    };

    return (
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Layer 5 Practical Lab — Session Lifecycle &amp; Synchronization Checkpoints
          </h4>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
            State: <strong className="text-purple-500 uppercase">{sessionStatus}</strong> · Mode: {dialogMode}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <button
            type="button"
            onClick={() => {
              setSessionStatus('open');
              onSyncDemoParams({ l5State: 'open', l5Checkpoints: checkpoints.length });
              pushSession('[ESTABLISH] Session #SES-4092 opened between Host A and Host B.');
            }}
            className={btnPrimary}
          >
            Start Session
          </button>
          <button
            type="button"
            disabled={sessionStatus !== 'open'}
            onClick={() => {
              const cpName = `CP-${checkpoints.length + 1} (${(checkpoints.length + 1) * 25} MB)`;
              const next = [...checkpoints, cpName];
              setCheckpoints(next);
              onSyncDemoParams({ l5State: 'open', l5Checkpoints: next.length });
              pushSession(`[CHECKPOINT] Sync marker ${cpName} confirmed by peer.`);
            }}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 disabled:opacity-40 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
          >
            Insert Checkpoint
          </button>
          <button
            type="button"
            disabled={sessionStatus === 'closed'}
            onClick={() => {
              const nextState = sessionStatus === 'paused' ? 'open' : 'paused';
              setSessionStatus(nextState);
              onSyncDemoParams({ l5State: nextState });
              pushSession(
                nextState === 'paused'
                  ? '[HOLD] Session paused. State preserved at last checkpoint.'
                  : `[RESUME] Session resumed cleanly from ${checkpoints[checkpoints.length - 1] || 'Byte 0'}.`
              );
            }}
            className="px-3.5 py-2 rounded-lg bg-amber-600 disabled:opacity-40 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
          >
            {sessionStatus === 'paused' ? 'Resume Session' : 'Pause / Hold'}
          </button>
          <button
            type="button"
            disabled={sessionStatus === 'closed'}
            onClick={() => {
              setSessionStatus('closed');
              setCheckpoints([]);
              onSyncDemoParams({ l5State: 'closed', l5Checkpoints: 0 });
              pushSession('[TERMINATE] Graceful session teardown completed. Resources freed.');
            }}
            className="px-3.5 py-2 rounded-lg bg-rose-600 disabled:opacity-40 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
          >
            Terminate
          </button>
          <select
            value={dialogMode}
            onChange={(e) => setDialogMode(e.target.value as typeof dialogMode)}
            aria-label="Dialog control mode"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="Full-Duplex">Full-Duplex</option>
            <option value="Half-Duplex">Half-Duplex</option>
            <option value="Simplex">Simplex</option>
          </select>
        </div>

        <div className="rounded-lg p-3 bg-slate-950 text-purple-300 text-xs font-mono space-y-1">
          {sessionLog.map((l, idx) => (
            <div key={idx}>{l}</div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- LAYER 4 ----------------
  if (layerId === 4) {
    const runTransportSim = () => {
      const chunks = ['HELLO', ' FROM', ' LAYER', ' FOUR!'];
      const logs: string[] = [];
      if (l4Proto === 'tcp') {
        logs.push(`[TCP] 3-Way Handshake -> SYN / SYN-ACK / ACK (Dst Port ${destPort}, RTT ${delayMs}ms)`);
      } else {
        logs.push(`[UDP] Connectionless stream started immediately (Dst Port ${destPort}, Delay ${delayMs}ms)`);
      }
      let lost = false;
      chunks.forEach((chunk, i) => {
        const dropped = i === 2 && lossPct > 0;
        if (dropped) {
          lost = true;
          logs.push(`  Seg #${i + 1} "${chunk}" -> DROPPED in transit (${lossPct}% loss profile)`);
          if (l4Proto === 'tcp') {
            logs.push(`  [TCP RETRANSMIT] Timeout -> Resent Seg #${i + 1} "${chunk}" -> ACK #${i + 1} received!`);
          } else {
            logs.push(`  [UDP] No retransmission — receiver skips Seg #${i + 1} to keep low latency.`);
          }
        } else {
          logs.push(
            `  Seg #${i + 1} "${chunk}" -> Delivered in ${delayMs}ms${l4Proto === 'tcp' ? ` (ACK #${i + 1})` : ''}`
          );
        }
      });
      logs.push(
        `Reassembled at Port ${destPort}: "${l4Proto === 'tcp' || !lost ? 'HELLO FROM LAYER FOUR!' : 'HELLO FROM [GAP] FOUR!'}"`
      );
      setL4Events(logs);
      onSyncDemoParams({ l4Protocol: l4Proto, l4PacketLoss: lossPct > 0 });
      onExperimentRun(4);
    };

    return (
      <div className={cardClass}>
        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-3">
          Layer 4 Practical Lab — TCP vs UDP, Ports, Packet Loss &amp; Retransmission
        </h4>
        <div className="grid sm:grid-cols-4 gap-3 mb-3 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">Protocol</label>
            <div className="flex gap-1">
              {(['tcp', 'udp'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setL4Proto(p);
                    onSyncDemoParams({ l4Protocol: p });
                  }}
                  className={`flex-1 py-1.5 rounded-md font-semibold uppercase cursor-pointer ${
                    l4Proto === p
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Dest Port (e.g. 80, 443, 53)</label>
            <input
              type="number"
              min={1}
              max={65535}
              value={destPort}
              onChange={(e) => setDestPort(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">
              Packet Loss: <span className="font-mono tabular-nums">{lossPct}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={60}
              value={lossPct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setLossPct(v);
                onSyncDemoParams({ l4PacketLoss: v > 0 });
              }}
              className="w-full accent-emerald-500"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">
              Network Delay: <span className="font-mono tabular-nums">{delayMs} ms</span>
            </label>
            <input
              type="range"
              min={5}
              max={250}
              value={delayMs}
              onChange={(e) => setDelayMs(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        </div>
        <button type="button" onClick={runTransportSim} className={btnPrimary}>
          Simulate {l4Proto.toUpperCase()} Delivery
        </button>
        {l4Events.length > 0 && (
          <div className="mt-3 rounded-lg p-3 bg-slate-950 text-emerald-300 text-xs font-mono space-y-1">
            {l4Events.map((ev, i) => (
              <div key={i}>{ev}</div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---------------- LAYER 3 ----------------
  if (layerId === 3) {
    const runPing = () => {
      const hops = routeChoice === 'direct' ? ['192.168.10.1 (R1)', '10.20.0.1 (R2)', '10.20.5.50 (Server)'] : ['192.168.10.1 (R1)', '172.16.4.1 (R3 Alt)', '10.20.0.1 (R2)', '10.20.5.50 (Server)'];
      const expired = pingTtl < hops.length;
      onSyncDemoParams({ l3Route: routeChoice, l3TtlExpired: expired });
      onExperimentRun(3);
      if (expired) {
        setPingLog([
          `PING 10.20.5.50 from ${ipInput} with initial TTL=${pingTtl}:`,
          `Hop 1: ${hops[0]} decrements TTL -> ${Math.max(0, pingTtl - 1)}`,
          `[ICMP Type 11 — Time Exceeded] TTL hit 0 before reaching destination! Packet dropped to prevent routing loop.`,
        ]);
      } else {
        setPingLog([
          `PING 10.20.5.50 from ${ipInput} (${routeChoice} route, TTL=${pingTtl}):`,
          ...hops.map((h, i) => `  Hop ${i + 1}: ${h} (Remaining TTL=${pingTtl - (i + 1)})`),
          `ICMP Echo Reply received from 10.20.5.50 — RTT ${routeChoice === 'direct' ? '6.4' : '19.8'} ms (0% loss).`,
        ]);
      }
    };

    return (
      <div className={cardClass}>
        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-3">
          Layer 3 Practical Lab — IPv4 Subnet Calculator, Simulated Ping &amp; TTL Expiration
        </h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs text-slate-500 mb-1">IPv4 Address</label>
                <input
                  value={ipInput}
                  onChange={(e) => {
                    setIpInput(e.target.value);
                    onExperimentRun(3);
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">CIDR /{cidr}</label>
                <input
                  type="number"
                  min={8}
                  max={30}
                  value={cidr}
                  onChange={(e) => setCidr(Number(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div><span className="text-slate-500">Mask:</span> {subnetInfo.subnetMask}</div>
              <div><span className="text-slate-500">Class:</span> {subnetInfo.ipClass}</div>
              <div><span className="text-slate-500">Network:</span> {subnetInfo.networkAddress}</div>
              <div><span className="text-slate-500">Broadcast:</span> {subnetInfo.broadcastAddress}</div>
              <div><span className="text-slate-500">Range:</span> {subnetInfo.firstHost} – {subnetInfo.lastHost}</div>
              <div><span className="text-slate-500">Hosts:</span> {subnetInfo.usableHosts.toLocaleString()}</div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">
                  Initial TTL: <span className="font-mono tabular-nums">{pingTtl}</span> (Try 1 or 2!)
                </label>
                <input
                  type="range"
                  min={1}
                  max={64}
                  value={pingTtl}
                  onChange={(e) => setPingTtl(Number(e.target.value))}
                  className="w-36 accent-amber-500"
                />
              </div>
              <div className="flex gap-1">
                {(['direct', 'alternate'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRouteChoice(r);
                      onSyncDemoParams({ l3Route: r });
                    }}
                    className={`px-2.5 py-1.5 rounded-md font-semibold capitalize cursor-pointer ${
                      routeChoice === r
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {r} Route
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={runPing} className={btnPrimary}>
              Execute Simulated Ping
            </button>
            {pingLog.length > 0 && (
              <div className="rounded-lg p-3 bg-slate-950 text-amber-300 text-xs font-mono space-y-1">
                {pingLog.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- LAYER 2 ----------------
  if (layerId === 2) {
    const crcMatches = sentCrc === receivedCrc;

    return (
      <div className={cardClass}>
        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-3">
          Layer 2 Practical Lab — Ethernet Frame Builder, CRC-32 Error Detection &amp; ARP
        </h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Source MAC</label>
                <input value={srcMac} onChange={(e) => setSrcMac(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Destination MAC</label>
                <input value={dstMac} onChange={(e) => setDstMac(e.target.value)} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Frame Payload</label>
              <input
                value={framePayload}
                onChange={(e) => {
                  setFramePayload(e.target.value);
                  onExperimentRun(2);
                }}
                className={inputClass}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCorruptBit((v) => !v);
                  onExperimentRun(2);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  corruptBit
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {corruptBit ? 'Clear Bit Corruption' : 'Inject 1-Bit Line Noise'}
              </button>
              <span className="text-xs font-mono text-slate-500">
                MAC Valid: {isValidMac(srcMac) && isValidMac(dstMac) ? 'YES' : 'INVALID FORMAT'}
              </span>
            </div>
            <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-1">
              <div>Sender FCS CRC-32: <span className="text-cyan-500">0x{sentCrc}</span></div>
              <div>Receiver Computed: <span className={crcMatches ? 'text-emerald-500' : 'text-rose-500'}>0x{receivedCrc}</span></div>
              <div className={`flex items-center gap-1.5 pt-1 font-sans font-semibold ${crcMatches ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {crcMatches ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Frame Integrity Verified — Accepted by NIC
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" /> CRC Mismatch Detected — Corrupted Frame Discarded!
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs text-slate-500">ARP Resolution &amp; Switch Forwarding Mode</label>
            <div className="flex gap-2">
              <input value={arpTargetIp} onChange={(e) => setArpTargetIp(e.target.value)} className={inputClass} />
              <button
                type="button"
                onClick={() => {
                  setArpLog([
                    `1. [ARP Broadcast FF:FF:FF:FF:FF:FF] "Who has ${arpTargetIp}? Tell 192.168.10.10"`,
                    `2. [Switch SW-01] Floods ARP Request out all ports in VLAN 10.`,
                    `3. [ARP Unicast Reply] "${arpTargetIp} is at ${dstMac}"`,
                    `4. [Switch CAM Table Updated] Port Gi0/2 -> ${dstMac} (Future traffic unicast!).`,
                  ]);
                  onSyncDemoParams({ l2Mode: 'broadcast' });
                  onExperimentRun(2);
                }}
                className={btnPrimary}
              >
                Run ARP
              </button>
            </div>
            <div className="flex gap-1.5">
              {(['unicast', 'broadcast', 'vlan'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onSyncDemoParams({ l2Mode: m });
                    onExperimentRun(2);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-medium capitalize bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-600 hover:text-white cursor-pointer transition-colors"
                >
                  3D: {m}
                </button>
              ))}
            </div>
            {arpLog.length > 0 && (
              <div className="rounded-lg p-3 bg-slate-950 text-rose-300 text-xs font-mono space-y-1">
                {arpLog.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- LAYER 1 ----------------
  const attenuationDb =
    l1Medium === 'fiber'
      ? +(l1Distance * 0.03).toFixed(1)
      : l1Medium === 'copper'
        ? +(l1Distance * 0.22 + l1Noise * 0.15).toFixed(1)
        : +(l1Distance * 0.45 + l1Noise * 0.4).toFixed(1);
  const signalQuality = Math.max(8, Math.round(100 - attenuationDb * 1.4));

  return (
    <div className={cardClass}>
      <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-3">
        Layer 1 Practical Lab — Binary Converter, Copper vs Fiber vs Wi-Fi &amp; Signal Oscilloscope
      </h4>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Text to Raw Binary Bits (0s &amp; 1s)</label>
            <input
              value={l1Text}
              onChange={(e) => {
                setL1Text(e.target.value);
                onExperimentRun(1);
              }}
              maxLength={12}
              className={inputClass}
            />
          </div>
          <div className="rounded-lg p-3 bg-slate-950 text-cyan-300 text-xs font-mono break-all">
            {l1Binary}
          </div>
          <div className="flex gap-1.5">
            {(['copper', 'fiber', 'wireless'] as const).map((med) => (
              <button
                key={med}
                type="button"
                onClick={() => {
                  setL1Medium(med);
                  onSyncDemoParams({ l1Medium: med });
                  onExperimentRun(1);
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  l1Medium === med
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {med}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-slate-500 block">
                Distance: <span className="font-mono tabular-nums">{l1Distance} m</span>
              </label>
              <input
                type="range"
                min={5}
                max={150}
                value={l1Distance}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setL1Distance(v);
                  onSyncDemoParams({ l1Distance: Math.min(100, Math.round((v / 150) * 100)) });
                }}
                className="w-full accent-cyan-500"
              />
            </div>
            <div>
              <label className="text-slate-500 block">
                Speed: <span className="font-mono tabular-nums">{l1Speed} Mbps</span>
              </label>
              <input
                type="range"
                min={10}
                max={10000}
                step={10}
                value={l1Speed}
                onChange={(e) => setL1Speed(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
            <div>
              <label className="text-slate-500 block">
                EMI Noise: <span className="font-mono tabular-nums">{l1Noise}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={80}
                value={l1Noise}
                onChange={(e) => setL1Noise(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Real-time SVG NRZ / Optical / RF Oscilloscope */}
          <div className="rounded-lg p-3 bg-slate-950 border border-slate-800">
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1.5 tabular-nums">
              <span>Signal Quality: <strong className={signalQuality > 60 ? 'text-emerald-400' : 'text-amber-400'}>{signalQuality}%</strong></span>
              <span>Attenuation: {attenuationDb} dB</span>
              <span>Bit Time: {(1000 / l1Speed).toFixed(2)} ns</span>
            </div>
            <svg viewBox="0 0 360 74" className="w-full h-[74px]" aria-label="Physical signal oscilloscope">
              <line x1="0" y1="37" x2="360" y2="37" stroke="#1e293b" strokeDasharray="4 4" />
              <polyline
                fill="none"
                stroke={l1Medium === 'fiber' ? '#22d3ee' : l1Medium === 'copper' ? '#f59e0b' : '#818cf8'}
                strokeWidth="2.2"
                points={l1BitsArr
                  .flatMap((bit, i) => {
                    const x0 = i * 15;
                    const x1 = x0 + 15;
                    const decay = Math.max(0.25, 1 - (i / 24) * (1 - signalQuality / 100));
                    const jitter =
                      l1Medium === 'fiber' ? 0 : ((i % 3) - 1) * (l1Noise / 100) * 8;
                    const y = (bit === 1 ? 37 - 24 * decay : 37 + 24 * decay) + jitter;
                    return [`${x0},${y.toFixed(1)}`, `${x1},${y.toFixed(1)}`];
                  })
                  .join(' ')}
              />
            </svg>
            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
              <span>
                {l1Medium === 'fiber'
                  ? 'Optical Fiber is immune to EMI noise.'
                  : l1Medium === 'copper'
                    ? 'Copper Cat6 degrades above 100m or heavy EMI.'
                    : 'Wi-Fi RF attenuates rapidly with distance & interference.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setL1Distance(25);
                  setL1Noise(10);
                }}
                className="inline-flex items-center gap-1 text-cyan-400 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
