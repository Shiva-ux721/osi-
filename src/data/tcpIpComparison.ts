import { BilingualText } from '../types/osi';

export interface TcpIpLayerData {
  id: number; // 4 down to 1
  name: BilingualText;
  shortName: string;
  color: string;
  hexColor: number;
  mappedOsiLayers: number[];
  protocols: string[];
  description: BilingualText;
  differences: BilingualText;
}

export const TCPIP_LAYERS: TcpIpLayerData[] = [
  {
    id: 4,
    name: { en: 'Application Layer', hi: 'एप्लिकेशन लेयर' },
    shortName: 'Application',
    color: '#38BDF8',
    hexColor: 0x38bdf8,
    mappedOsiLayers: [7, 6, 5],
    protocols: ['HTTP / HTTPS', 'DNS', 'SMTP / IMAP', 'SSH', 'DHCP', 'TLS (in practice)'],
    description: {
      en: 'Combines OSI Application (7), Presentation (6), and Session (5) responsibilities directly inside application protocols and runtime libraries.',
      hi: 'यह OSI की एप्लिकेशन (7), प्रेजेंटेशन (6) और सेशन (5) तीनों परतों का काम एक साथ संभालती है।',
    },
    differences: {
      en: 'Real web apps use HTTP/TLS/JSON directly over OS sockets instead of passing through three separate formal OSI layers.',
      hi: 'वास्तविक इंटरनेट ऐप्स अलग-अलग तीन परतों के बजाय सीधे HTTP, TLS और JSON के ज़रिए काम करते हैं।',
    },
  },
  {
    id: 3,
    name: { en: 'Transport Layer', hi: 'ट्रांसपोर्ट लेयर' },
    shortName: 'Transport',
    color: '#34D399',
    hexColor: 0x34d399,
    mappedOsiLayers: [4],
    protocols: ['TCP', 'UDP', 'QUIC', 'SCTP'],
    description: {
      en: 'Maps directly 1-to-1 with OSI Layer 4, providing end-to-end host-to-host process delivery via ports, segmentation, and reliability.',
      hi: 'यह सीधे OSI लेयर 4 के बराबर है — पोर्ट नंबर, सेगमेंटेशन और विश्वसनीय डेटा डिलीवरी संभालती है।',
    },
    differences: {
      en: 'While OSI originally mandated connection-oriented reliability at Layer 4, TCP/IP explicitly embraces both reliable TCP and fast connectionless UDP.',
      hi: 'TCP/IP में विश्वसनीय TCP और तेज़ UDP दोनों को समान महत्व दिया गया है।',
    },
  },
  {
    id: 2,
    name: { en: 'Internet Layer', hi: 'इंटरनेट लेयर' },
    shortName: 'Internet',
    color: '#F59E0B',
    hexColor: 0xf59e0b,
    mappedOsiLayers: [3],
    protocols: ['IPv4', 'IPv6', 'ICMP', 'OSPF', 'BGP', 'IPsec'],
    description: {
      en: 'Corresponds to OSI Layer 3 (Network), managing logical IP addressing, packet forwarding, and inter-network routing.',
      hi: 'यह OSI लेयर 3 (नेटवर्क) के समान है और IP एड्रेसिंग व राउटिंग करती है।',
    },
    differences: {
      en: 'IP is strictly connectionless best-effort; packet loss recovery is delegated upward to TCP rather than handled inside the Internet layer.',
      hi: 'IP कनेक्शन-रहित है; पैकेट खोने पर सुधार की ज़िम्मेदारी ऊपर TCP को दी जाती है।',
    },
  },
  {
    id: 1,
    name: { en: 'Network Access (Link) Layer', hi: 'नेटवर्क एक्सेस (लिंक) लेयर' },
    shortName: 'Network Access',
    color: '#FB7185',
    hexColor: 0xfb7185,
    mappedOsiLayers: [2, 1],
    protocols: ['Ethernet (802.3)', 'Wi-Fi (802.11)', 'ARP', 'PPP', 'Fiber / Copper Signaling'],
    description: {
      en: 'Merges OSI Data Link (2) and Physical (1) layers, handling local framing, MAC addressing, and physical bit transmission.',
      hi: 'यह OSI की डेटा लिंक (2) और फ़िज़िकल (1) दोनों परतों को मिलाकर लोकल फ़्रेमिंग और भौतिक सिग्नल संभालती है।',
    },
    differences: {
      en: 'TCP/IP intentionally stays hardware-agnostic at the bottom so IP can run over Ethernet, Wi-Fi, 5G, optical fiber, or satellite links without redesign.',
      hi: 'TCP/IP निचली परत को हार्डवेयर-स्वतंत्र रखता है ताकि इंटरनेट केबल, Wi-Fi, फ़ाइबर और 5G सभी पर आसानी से चल सके।',
    },
  },
];

export interface ComparisonMetric {
  aspect: BilingualText;
  osi: BilingualText;
  tcpip: BilingualText;
}

export const MODEL_COMPARISON_TABLE: ComparisonMetric[] = [
  {
    aspect: { en: 'Number of Layers', hi: 'परतों की संख्या' },
    osi: { en: '7 distinct conceptual layers', hi: '7 अलग-अलग सैद्धांतिक परतें' },
    tcpip: { en: '4 practical layers (5 in hybrid textbooks)', hi: '4 व्यावहारिक परतें' },
  },
  {
    aspect: { en: 'Origin & Design Philosophy', hi: 'उत्पत्ति और सिद्धांत' },
    osi: { en: 'Developed by ISO as a theoretical reference standard before protocols', hi: 'ISO द्वारा प्रोटोकॉल से पहले एक मानक रेफरेंस मॉडल के रूप में बनाया गया' },
    tcpip: { en: 'Developed by DARPA around working ARPANET/Internet protocols first', hi: 'DARPA द्वारा वास्तविक कार्यशील इंटरनेट प्रोटोकॉल के आधार पर बनाया गया' },
  },
  {
    aspect: { en: 'Primary Strength', hi: 'मुख्य लाभ' },
    osi: { en: 'Unmatched clarity for teaching, modular design, and systematic troubleshooting', hi: 'पढ़ाने और चरणबद्ध नेटवर्क ट्रबलशूटिंग के लिए सर्वश्रेष्ठ' },
    tcpip: { en: 'Proven global scalability powering the entire real-world Internet', hi: 'पूरी दुनिया के वास्तविक इंटरनेट को चलाने वाला सिद्ध मानक' },
  },
  {
    aspect: { en: 'Key Limitation', hi: 'मुख्य सीमा' },
    osi: { en: 'Real protocols (TLS, ARP, HTTP/3) often span across strict layer boundaries', hi: 'असली प्रोटोकॉल (जैसे TLS, ARP) सख्त OSI सीमाओं में 1-to-1 फिट नहीं होते' },
    tcpip: { en: 'Bundles Data Link & Physical together, offering less granularity for hardware faults', hi: 'लेयर 1 और 2 को मिला देने से हार्डवेयर खराबी का विभाजन कम स्पष्ट होता है' },
  },
];
