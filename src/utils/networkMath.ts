import { TopologyDevice, TopologyLink } from '../types/osi';

/** Convert ASCII/UTF-8 text to space-separated 8-bit binary strings */
export function textToBinary(text: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  return Array.from(bytes)
    .map((b) => b.toString(2).padStart(8, '0'))
    .join(' ');
}

/** Convert text to UTF-8 hex bytes */
export function textToHex(text: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  return Array.from(bytes)
    .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');
}

/** Convert text to decimal ASCII/UTF-8 code points */
export function textToAsciiCodes(text: string): string {
  return Array.from(text)
    .map((ch) => ch.charCodeAt(0))
    .join(' ');
}

/** Real IEEE 802.3 CRC-32 checksum calculation */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

/** Reversible stream XOR cipher for Presentation Layer encryption lab (outputs hex) */
export function encryptMessageHex(plaintext: string, key: string): string {
  const safeKey = key.length > 0 ? key : 'TLSKEY256';
  const dataBytes = new TextEncoder().encode(plaintext);
  const keyBytes = new TextEncoder().encode(safeKey);
  const out = new Uint8Array(dataBytes.length);
  for (let i = 0; i < dataBytes.length; i++) {
    const k = keyBytes[i % keyBytes.length];
    const mix = (k + i * 17) & 0xff;
    out[i] = dataBytes[i] ^ mix;
  }
  return Array.from(out)
    .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
    .join('');
}

export function decryptMessageHex(hex: string, key: string): string {
  const clean = hex.replace(/[^0-9a-fA-F]/g, '');
  if (clean.length === 0 || clean.length % 2 !== 0) return '';
  const safeKey = key.length > 0 ? key : 'TLSKEY256';
  const keyBytes = new TextEncoder().encode(safeKey);
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    const enc = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    const k = keyBytes[i % keyBytes.length];
    const mix = (k + i * 17) & 0xff;
    bytes[i] = enc ^ mix;
  }
  try {
    return new TextDecoder().decode(bytes);
  } catch {
    return '[Corrupted Byte Stream]';
  }
}

/** Simple Run-Length Encoding compression demonstration */
export function runLengthCompress(input: string): {
  compressed: string;
  originalBytes: number;
  compressedBytes: number;
  ratioPercent: number;
} {
  if (!input) {
    return { compressed: '', originalBytes: 0, compressedBytes: 0, ratioPercent: 0 };
  }
  let compressed = '';
  let count = 1;
  for (let i = 1; i <= input.length; i++) {
    if (input[i] === input[i - 1]) {
      count++;
    } else {
      compressed += count > 2 ? `${count}${input[i - 1]}` : input[i - 1].repeat(count);
      count = 1;
    }
  }
  const originalBytes = new TextEncoder().encode(input).length;
  const compressedBytes = new TextEncoder().encode(compressed).length;
  const ratioPercent =
    originalBytes > 0
      ? Math.round(((originalBytes - compressedBytes) / originalBytes) * 100)
      : 0;
  return { compressed, originalBytes, compressedBytes, ratioPercent };
}

/** IPv4 validation and subnet calculation */
export function parseIpv4(ip: string): number[] | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => {
    if (!/^\d+$/.test(p)) return -1;
    return Number(p);
  });
  if (nums.some((n) => n < 0 || n > 255)) return null;
  return nums;
}

export function calculateSubnet(ip: string, cidr: number): {
  valid: boolean;
  subnetMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstHost: string;
  lastHost: string;
  usableHosts: number;
  ipClass: string;
} {
  const octets = parseIpv4(ip);
  if (!octets || cidr < 8 || cidr > 30) {
    return {
      valid: false,
      subnetMask: 'Invalid',
      networkAddress: 'Invalid',
      broadcastAddress: 'Invalid',
      firstHost: 'Invalid',
      lastHost: 'Invalid',
      usableHosts: 0,
      ipClass: 'Invalid',
    };
  }

  const ipInt =
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = (0xffffffff << (32 - cidr)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

  const toIp = (n: number) =>
    `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;

  const usableHosts = Math.max(0, Math.pow(2, 32 - cidr) - 2);
  let ipClass = 'Class C';
  if (octets[0] < 128) ipClass = 'Class A';
  else if (octets[0] < 192) ipClass = 'Class B';
  else if (octets[0] < 224) ipClass = 'Class C';
  else ipClass = 'Class D/E';

  return {
    valid: true,
    subnetMask: toIp(maskInt),
    networkAddress: toIp(netInt),
    broadcastAddress: toIp(bcastInt),
    firstHost: toIp((netInt + 1) >>> 0),
    lastHost: toIp((bcastInt - 1) >>> 0),
    usableHosts,
    ipClass,
  };
}

export function isValidMac(mac: string): boolean {
  return /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(mac.trim());
}

/** Generate a realistic random unicast MAC address */
export function randomMac(seedOffset = 0): string {
  const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');
  const b1 = 0x02; // locally administered unicast
  const b2 = (0x1a + seedOffset * 7) & 0xff;
  const b3 = (0x4f + seedOffset * 13) & 0xff;
  const b4 = Math.floor(Math.random() * 256);
  const b5 = Math.floor(Math.random() * 256);
  const b6 = Math.floor(Math.random() * 256);
  return `${hex(b1)}:${hex(b2)}:${hex(b3)}:${hex(b4)}:${hex(b5)}:${hex(b6)}`;
}

/** Compute active shortest path through a Topology graph (BFS respecting online status & active links) */
export function findTopologyPath(
  devices: TopologyDevice[],
  links: TopologyLink[],
  sourceId: string,
  destId: string
): {
  reachable: boolean;
  pathIds: string[];
  reason?: string;
} {
  const deviceMap = new Map(devices.map((d) => [d.id, d]));
  const src = deviceMap.get(sourceId);
  const dst = deviceMap.get(destId);

  if (!src || !dst) return { reachable: false, pathIds: [], reason: 'Source or destination device missing.' };
  if (!src.online) return { reachable: false, pathIds: [], reason: `${src.label} is powered off or disconnected.` };
  if (!dst.online) return { reachable: false, pathIds: [], reason: `${dst.label} is powered off or unreachable.` };
  if (sourceId === destId) return { reachable: true, pathIds: [sourceId] };

  const adj = new Map<string, string[]>();
  devices.forEach((d) => adj.set(d.id, []));

  links.forEach((l) => {
    if (!l.active) return;
    const a = deviceMap.get(l.from);
    const b = deviceMap.get(l.to);
    if (a?.online && b?.online) {
      adj.get(l.from)?.push(l.to);
      adj.get(l.to)?.push(l.from);
    }
  });

  const queue: string[][] = [[sourceId]];
  const visited = new Set<string>([sourceId]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    const neighbors = adj.get(current) || [];
    for (const next of neighbors) {
      if (next === destId) {
        return { reachable: true, pathIds: [...path, next] };
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }

  return {
    reachable: false,
    pathIds: [],
    reason: 'No active physical/logical path exists between the selected devices. Check cables and intermediate devices.',
  };
}

/** Return the highest OSI layer processed by a device type */
export function getDeviceOsiLayers(kind: TopologyDevice['kind']): number[] {
  switch (kind) {
    case 'hub':
      return [1];
    case 'switch':
    case 'wap':
      return [1, 2];
    case 'router':
      return [1, 2, 3];
    case 'desktop':
    case 'laptop':
    case 'server':
      return [1, 2, 3, 4, 5, 6, 7];
    default:
      return [1];
  }
}
