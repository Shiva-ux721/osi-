import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Info,
} from 'lucide-react';
import { BilingualText, LanguageMode } from '../types/osi';
import { EncapsulationScene } from '../three/EncapsulationScene';
import { BilingualBlock } from './BilingualBlock';
import { computeCrc32, encryptMessageHex, textToBinary } from '../utils/networkMath';

interface TransmissionSimulatorProps {
  language: LanguageMode;
  dark: boolean;
  onRunCompleted: () => void;
}

interface EncapStep {
  index: number;
  side: 'sender' | 'medium' | 'receiver';
  layerId: number;
  title: string;
  pduLabel: string;
  explanation: BilingualText;
  addedTag?: string;
  removedTag?: string;
}

export const TransmissionSimulator: React.FC<TransmissionSimulatorProps> = ({
  language,
  dark,
  onRunCompleted,
}) => {
  const [message, setMessage] = useState('HELLO WORLD');
  const [transportProto, setTransportProto] = useState<'TCP' | 'UDP'>('TCP');
  const [tlsEnabled, setTlsEnabled] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const encryptedHex = useMemo(
    () => (tlsEnabled ? encryptMessageHex(message || 'HELLO WORLD', 'TLS13KEY').slice(0, 24) : message || 'HELLO WORLD'),
    [message, tlsEnabled]
  );
  const crc = useMemo(
    () => computeCrc32(`02:1A:4F:00:00:01|02:1A:4F:00:00:02|${encryptedHex}`),
    [encryptedHex]
  );
  const binaryPreview = useMemo(
    () => textToBinary((message || 'HELLO WORLD').slice(0, 6)),
    [message]
  );

  const steps: EncapStep[] = useMemo(
    () => [
      {
        index: 0,
        side: 'sender',
        layerId: 7,
        title: 'Computer A · Layer 7 (Application) — Create Message',
        pduLabel: 'Application Data',
        addedTag: `APP: "${message || 'HELLO WORLD'}"`,
        explanation: {
          en: `Computer A's application creates the message "${message || 'HELLO WORLD'}" and hands it to the network stack with HTTP/App semantics.`,
          hi: `कंप्यूटर A का ऐप "${message || 'HELLO WORLD'}" संदेश बनाता है और उसे नेटवर्क स्टैक को सौंपता है।`,
        },
      },
      {
        index: 1,
        side: 'sender',
        layerId: 6,
        title: 'Computer A · Layer 6 (Presentation) — Format & Encrypt',
        pduLabel: tlsEnabled ? 'UTF-8 + TLS Encrypted Data' : 'UTF-8 Encoded Data',
        addedTag: tlsEnabled ? 'L6 [UTF-8 | TLS Enc]' : 'L6 [UTF-8 Plain]',
        explanation: {
          en: tlsEnabled
            ? 'Data is encoded in UTF-8 and conceptually encrypted with TLS into ciphertext so eavesdroppers cannot read it.'
            : 'Data is encoded in UTF-8 syntax without encryption.',
          hi: tlsEnabled
            ? 'डेटा को UTF-8 में एन्कोड और TLS से एन्क्रिप्ट किया जाता है ताकि बीच में कोई इसे पढ़ न सके।'
            : 'डेटा को बिना एन्क्रिप्शन के UTF-8 में एन्कोड किया जाता है।',
        },
      },
      {
        index: 2,
        side: 'sender',
        layerId: 5,
        title: 'Computer A · Layer 5 (Session) — Attach Session Context',
        pduLabel: 'Session PDU',
        addedTag: 'L5 [SID:#8841 | CP:01]',
        explanation: {
          en: 'Manages the active communication dialog, assigning Session ID #8841 and synchronization state between Computer A and Computer B.',
          hi: 'कंप्यूटर A और B के बीच सेशन ID #8841 और सिंक्रोनाइज़ेशन चेकपॉइंट जोड़ा जाता है।',
        },
      },
      {
        index: 3,
        side: 'sender',
        layerId: 4,
        title: `Computer A · Layer 4 (Transport) — Add ${transportProto} Header`,
        pduLabel: transportProto === 'TCP' ? 'TCP Segment' : 'UDP Datagram',
        addedTag:
          transportProto === 'TCP'
            ? 'L4 [TCP Src:51420 Dst:443 Seq:101]'
            : 'L4 [UDP Src:51420 Dst:443 Len:28]',
        explanation: {
          en: `Prepends a ${transportProto} header with source port 51420 and destination port 443, turning the data into a ${transportProto === 'TCP' ? 'Segment' : 'Datagram'}.`,
          hi: `स्रोत पोर्ट 51420 और लक्ष्य पोर्ट 443 के साथ ${transportProto} हेडर जोड़ा जाता है, जिससे यह सेगमेंट/डेटाग्राम बनता है।`,
        },
      },
      {
        index: 4,
        side: 'sender',
        layerId: 3,
        title: 'Computer A · Layer 3 (Network) — Add IPv4 Header',
        pduLabel: 'IPv4 Packet',
        addedTag: 'L3 [IP 192.168.10.10 → 10.20.0.50 | TTL:64]',
        explanation: {
          en: 'Wraps the segment with logical Source IP (192.168.10.10), Destination IP (10.20.0.50), and TTL=64 to create a routable IP Packet.',
          hi: 'सोर्स IP (192.168.10.10), डेस्टिनेशन IP (10.20.0.50) और TTL=64 जोड़कर एक IP पैकेट बनाया जाता है।',
        },
      },
      {
        index: 5,
        side: 'sender',
        layerId: 2,
        title: 'Computer A · Layer 2 (Data Link) — Add Ethernet Header & CRC Trailer',
        pduLabel: 'Ethernet Frame',
        addedTag: `L2 [MAC 02:..:01 → 02:..:02] + [FCS 0x${crc}]`,
        explanation: {
          en: `Adds the local Source/Destination MAC header AND appends the 32-bit CRC trailer (0x${crc}) for error detection, forming an Ethernet Frame.`,
          hi: `लोकल MAC एड्रेस हेडर और अंत में त्रुटि जाँच के लिए CRC-32 ट्रेलर (0x${crc}) जोड़कर ईथरनेट फ़्रेम बनाया जाता है।`,
        },
      },
      {
        index: 6,
        side: 'sender',
        layerId: 1,
        title: 'Computer A · Layer 1 (Physical) — Serialize to Raw Bits',
        pduLabel: 'Binary Bitstream (0s & 1s)',
        explanation: {
          en: 'The NIC converts the complete Ethernet frame into raw binary 0s and 1s modulated onto electrical voltage pulses or optical laser light.',
          hi: 'नेटवर्क कार्ड पूरे फ़्रेम को बाइनरी 0 और 1 के विद्युत या प्रकाश संकेतों में बदल देता है।',
        },
      },
      {
        index: 7,
        side: 'medium',
        layerId: 1,
        title: 'Transmission Medium — Signals Travelling Across Physical Link',
        pduLabel: 'Electrical / Optical / RF Signals',
        explanation: {
          en: `Raw physical signals carrying "${binaryPreview}..." propagate from Computer A to Computer B across the transmission medium.`,
          hi: `भौतिक केबल/फ़ाइबर के माध्यम से 0 और 1 के सिग्नल कंप्यूटर A से कंप्यूटर B तक यात्रा कर रहे हैं।`,
        },
      },
      {
        index: 8,
        side: 'receiver',
        layerId: 1,
        title: 'Computer B · Layer 1 (Physical) — Receive Signals & Recover Bits',
        pduLabel: 'Recovered Bitstream',
        explanation: {
          en: "Computer B's NIC samples the incoming physical pulses, reconstructs the raw binary 0s and 1s, and passes them up to Layer 2.",
          hi: 'कंप्यूटर B का नेटवर्क कार्ड सिग्नल ग्रहण करके वापस बाइनरी बिट्स तैयार करता है और लेयर 2 को देता है।',
        },
      },
      {
        index: 9,
        side: 'receiver',
        layerId: 2,
        title: 'Computer B · Layer 2 (Data Link) — Verify CRC & Strip Frame',
        pduLabel: 'IPv4 Packet (Unwrapped)',
        removedTag: 'Stripped L2 MAC Header & CRC-32 Trailer',
        explanation: {
          en: `Verifies destination MAC matches and recomputes CRC-32 (0x${crc} = VALID). Strips the Ethernet header & trailer and passes the IP Packet up.`,
          hi: `MAC एड्रेस और CRC-32 (0x${crc}) की सत्यता जांचकर फ़्रेम हेडर/ट्रेलर हटा दिया जाता है।`,
        },
      },
      {
        index: 10,
        side: 'receiver',
        layerId: 3,
        title: 'Computer B · Layer 3 (Network) — Check IP & Strip IPv4 Header',
        pduLabel: transportProto === 'TCP' ? 'TCP Segment' : 'UDP Datagram',
        removedTag: 'Stripped L3 IPv4 Header',
        explanation: {
          en: 'Confirms Destination IP 10.20.0.50 belongs to Computer B, removes the IPv4 header, and forwards the payload to the Transport Layer.',
          hi: 'लक्ष्य IP 10.20.0.50 की पुष्टि करके IPv4 हेडर हटा दिया जाता है और सेगमेंट को लेयर 4 पर भेजा जाता है।',
        },
      },
      {
        index: 11,
        side: 'receiver',
        layerId: 4,
        title: `Computer B · Layer 4 (Transport) — Reassemble & Route to Port 443`,
        pduLabel: 'Session PDU',
        removedTag: `Stripped L4 ${transportProto} Header`,
        explanation: {
          en: `Processes sequence numbers${transportProto === 'TCP' ? ', sends TCP ACK back,' : ''} removes the ${transportProto} header, and delivers data to Port 443.`,
          hi: `${transportProto} हेडर हटाकर और सही क्रम में जोड़कर डेटा को पोर्ट 443 से जुड़े ऐप की ओर भेजा जाता है।`,
        },
      },
      {
        index: 12,
        side: 'receiver',
        layerId: 5,
        title: 'Computer B · Layer 5 (Session) — Validate Session & Checkpoint',
        pduLabel: 'Formatted Data',
        removedTag: 'Stripped L5 Session Header',
        explanation: {
          en: 'Matches Session ID #8841 and confirms synchronization checkpoint before handing the payload up to the Presentation Layer.',
          hi: 'सेशन ID #8841 और चेकपॉइंट की पुष्टि करके डेटा प्रेजेंटेशन लेयर को दिया जाता है।',
        },
      },
      {
        index: 13,
        side: 'receiver',
        layerId: 6,
        title: 'Computer B · Layer 6 (Presentation) — Decrypt & Decode UTF-8',
        pduLabel: 'Readable Text Data',
        removedTag: 'Decrypted & Decoded L6 Syntax',
        explanation: {
          en: tlsEnabled
            ? 'Decrypts the TLS ciphertext using the negotiated session key and decodes UTF-8 bytes back into human-readable characters.'
            : 'Decodes UTF-8 byte stream back into readable application characters.',
          hi: tlsEnabled
            ? 'TLS एन्क्रिप्टेड कोड को वापस डिक्रिप्ट करके पढ़ने योग्य UTF-8 टेक्स्ट में बदला जाता है।'
            : 'UTF-8 बाइट्स को वापस सामान्य अक्षरों में बदला जाता है।',
        },
      },
      {
        index: 14,
        side: 'receiver',
        layerId: 7,
        title: 'Computer B · Layer 7 (Application) — Message Delivered!',
        pduLabel: `"${message || 'HELLO WORLD'}"`,
        explanation: {
          en: `Decapsulation complete! Computer B's application receives the exact original message: "${message || 'HELLO WORLD'}".`,
          hi: `डीकैप्सुलेशन पूरा! कंप्यूटर B के ऐप को मूल संदेश "${message || 'HELLO WORLD'}" बिल्कुल सही रूप में मिल गया।`,
        },
      },
    ],
    [message, transportProto, tlsEnabled, crc, binaryPreview]
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          onRunCompleted();
          return prev;
        }
        return prev + 1;
      });
    }, Math.round(1700 / speed));
    return () => window.clearInterval(timer);
  }, [playing, speed, steps.length, onRunCompleted]);

  const current = steps[stepIndex];

  // Determine which headers are currently wrapped around the payload
  const hasL6 = stepIndex >= 1 && stepIndex <= 12;
  const hasL5 = stepIndex >= 2 && stepIndex <= 11;
  const hasL4 = stepIndex >= 3 && stepIndex <= 10;
  const hasL3 = stepIndex >= 4 && stepIndex <= 9;
  const hasL2 = stepIndex >= 5 && stepIndex <= 8;
  const isBits = stepIndex === 6 || stepIndex === 7 || stepIndex === 8;

  return (
    <div className="space-y-5">
      {/* Top Configuration & Playback Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Computer A Message
            </label>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={28}
              className="w-48 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm font-mono text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Transport</label>
            <div className="flex gap-1">
              {(['TCP', 'UDP'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTransportProto(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    transportProto === p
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
            <label className="block text-xs font-medium text-slate-500 mb-1">L6 Encryption</label>
            <button
              type="button"
              onClick={() => setTlsEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tlsEnabled
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              TLS {tlsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Transport Playback Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIndex((s) => Math.max(0, s - 1));
            }}
            disabled={stepIndex === 0}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
            title="Previous step"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIndex >= steps.length - 1) setStepIndex(0);
              setPlaying((p) => !p);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? 'Pause' : stepIndex === steps.length - 1 ? 'Replay' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIndex((s) => {
                const next = Math.min(steps.length - 1, s + 1);
                if (next === steps.length - 1) onRunCompleted();
                return next;
              });
            }}
            disabled={stepIndex === steps.length - 1}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
            title="Next step"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIndex(0);
            }}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-cyan-500 cursor-pointer"
            title="Restart"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-slate-800">
            {[0.5, 1, 1.5, 2].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-1 rounded text-xs font-mono cursor-pointer ${
                  speed === sp
                    ? 'bg-slate-900 dark:bg-slate-700 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3D Dual-Tower Encapsulation Visualization */}
      <EncapsulationScene stepIndex={stepIndex} dark={dark} />

      {/* Step Progress Scrub Bar + Live Nested PDU Inspector */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
              Step {stepIndex + 1} of {steps.length} · {current.pduLabel}
            </span>
            <span className="text-xs font-mono text-slate-500 uppercase">
              {current.side === 'sender'
                ? 'Encapsulation ↓'
                : current.side === 'medium'
                  ? 'Physical Transit →'
                  : 'Decapsulation ↑'}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={stepIndex}
            onChange={(e) => {
              setPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
            aria-label="Simulation timeline step"
            className="w-full accent-cyan-500 cursor-pointer"
          />

          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {current.title}
          </h3>
          <BilingualBlock text={current.explanation} language={language} />

          {/* Live Nested Header/Trailer Structure Visualizer */}
          <div className="pt-2">
            <div className="text-xs font-semibold text-slate-500 mb-2">
              Live Data Structure (Headers, Payload &amp; Trailer)
            </div>
            <div className="flex flex-wrap items-stretch gap-1 font-mono text-xs p-3 rounded-lg bg-slate-950 border border-slate-800 overflow-x-auto">
              {hasL2 && (
                <div className="px-2.5 py-2 rounded bg-rose-500/20 border border-rose-500/60 text-rose-300">
                  <div className="text-[10px] text-rose-400">L2 ETH HDR</div>
                  MAC 01→02
                </div>
              )}
              {hasL3 && (
                <div className="px-2.5 py-2 rounded bg-amber-500/20 border border-amber-500/60 text-amber-300">
                  <div className="text-[10px] text-amber-400">L3 IPv4 HDR</div>
                  .10.10→.0.50
                </div>
              )}
              {hasL4 && (
                <div className="px-2.5 py-2 rounded bg-emerald-500/20 border border-emerald-500/60 text-emerald-300">
                  <div className="text-[10px] text-emerald-400">L4 {transportProto} HDR</div>
                  51420→443
                </div>
              )}
              {hasL5 && (
                <div className="px-2.5 py-2 rounded bg-purple-500/20 border border-purple-500/60 text-purple-300">
                  <div className="text-[10px] text-purple-400">L5 SESS</div>
                  #8841
                </div>
              )}
              {hasL6 && (
                <div className="px-2.5 py-2 rounded bg-indigo-500/20 border border-indigo-500/60 text-indigo-300">
                  <div className="text-[10px] text-indigo-400">L6 PRES</div>
                  {tlsEnabled ? 'TLS' : 'UTF-8'}
                </div>
              )}
              <div className="px-3 py-2 rounded bg-cyan-500/25 border border-cyan-400/70 text-cyan-200 font-semibold">
                <div className="text-[10px] text-cyan-300">L7 PAYLOAD</div>
                {hasL6 && tlsEnabled ? `0x${encryptedHex}` : `"${message || 'HELLO WORLD'}"`}
              </div>
              {hasL2 && (
                <div className="px-2.5 py-2 rounded bg-rose-500/20 border border-rose-500/60 text-rose-300">
                  <div className="text-[10px] text-rose-400">L2 FCS TRL</div>
                  0x{crc}
                </div>
              )}
            </div>

            {isBits && (
              <div className="mt-2 p-2.5 rounded-lg bg-slate-900 border border-cyan-500/40 font-mono text-[11px] text-cyan-300 break-all">
                Layer 1 Wire Bitstream: {binaryPreview} ...
              </div>
            )}
          </div>
        </div>

        {/* Conceptual Accuracy Note: OSI vs Real-World TCP/IP */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
          <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400">
            <Info className="w-4 h-4 shrink-0" />
            <h4 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              OSI Conceptual Model vs Real-World TCP/IP
            </h4>
          </div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            This simulator visualizes the full 7-layer OSI conceptual pipeline so every responsibility
            is clear. In real-world Internet (TCP/IP) networking, protocols do not always map
            one-to-one to separate OSI headers:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
            <li>
              <strong>No standalone L5/L6 headers on the wire:</strong> Modern apps combine L5–L7
              inside protocols like HTTPS (HTTP + TLS encryption + session resumption) directly over
              TCP sockets.
            </li>
            <li>
              <strong>Real wire encapsulation</strong> typically consists of{' '}
              <span className="font-mono text-slate-800 dark:text-slate-200">
                Ethernet Header → IP Header → TCP/UDP Header → Application/TLS Payload → Ethernet FCS
              </span>
              .
            </li>
            <li>
              <strong>Educational Simulation Notice:</strong> All frames, IP headers, and bitstreams
              shown here are generated locally for educational visualization and do not transmit live
              traffic over your physical network card.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
