import { QuizQuestion } from '../types/osi';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // LAYER 7
  {
    id: 'q-l7-1',
    layer: 7,
    difficulty: 'beginner',
    type: 'mcq',
    prompt: {
      en: 'Which Application Layer protocol translates human-readable domain names like example.com into IP addresses?',
      hi: 'कौन-सा एप्लिकेशन लेयर प्रोटोकॉल example.com जैसे डोमेन नाम को IP एड्रेस में बदलता है?',
    },
    options: ['SMTP', 'DNS', 'DHCP', 'FTP'],
    correctAnswer: 'DNS',
    explanation: {
      en: 'DNS (Domain Name System, Port 53) resolves domain names into IPv4/IPv6 addresses so browsers know where to connect.',
      hi: 'DNS (पोर्ट 53) वेबसाइट के नाम को उसके IP एड्रेस में बदलता है।',
    },
  },
  {
    id: 'q-l7-2',
    layer: 7,
    difficulty: 'intermediate',
    type: 'true_false',
    prompt: {
      en: 'True or False: SMTP is primarily used for downloading emails from a mail server to multiple synchronized devices.',
      hi: 'सही या गलत: SMTP का मुख्य उपयोग कई डिवाइस पर ईमेल डाउनलोड और सिंक करने के लिए किया जाता है।',
    },
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: {
      en: 'False! SMTP sends outgoing mail. IMAP (or POP3) retrieves/synchronizes incoming mail.',
      hi: 'गलत! SMTP ईमेल भेजने के लिए होता है; ईमेल सिंक करने के लिए IMAP उपयोग होता है।',
    },
  },
  {
    id: 'q-l7-3',
    layer: 7,
    difficulty: 'advanced',
    type: 'fill_blank',
    prompt: {
      en: 'Fill in the blank: The secure file transfer protocol that runs encrypted over SSH port 22 is called ____.',
      hi: 'रिक्त स्थान भरें: SSH पोर्ट 22 पर चलने वाले सुरक्षित फ़ाइल ट्रांसफ़र प्रोटोकॉल को ____ कहा जाता है।',
    },
    correctAnswer: 'SFTP',
    acceptableAnswers: ['sftp', 'ssh file transfer protocol'],
    explanation: {
      en: 'SFTP (SSH File Transfer Protocol) encrypts both credentials and file data over TCP port 22, unlike plaintext FTP.',
      hi: 'SFTP (पोर्ट 22) SSH एन्क्रिप्शन के साथ सुरक्षित फ़ाइल ट्रांसफ़र प्रदान करता है।',
    },
  },
  // LAYER 6
  {
    id: 'q-l6-1',
    layer: 6,
    difficulty: 'beginner',
    type: 'identify_layer',
    prompt: {
      en: 'Identify the OSI Layer responsible for character encoding (UTF-8/ASCII), data compression (JPEG/GZIP), and encryption.',
      hi: 'उस OSI लेयर की पहचान करें जो एन्कोडिंग (UTF-8), कंप्रेशन (JPEG) और एन्क्रिप्शन संभालती है।',
    },
    options: [
      'Layer 7 — Application',
      'Layer 6 — Presentation',
      'Layer 5 — Session',
      'Layer 4 — Transport',
    ],
    correctAnswer: 'Layer 6 — Presentation',
    explanation: {
      en: 'Layer 6 (Presentation) translates data formats, compresses payloads, and handles cryptographic representation.',
      hi: 'लेयर 6 (प्रेजेंटेशन) डेटा अनुवाद, कंप्रेशन और एन्क्रिप्शन के लिए उत्तरदायी है।',
    },
  },
  {
    id: 'q-l6-2',
    layer: 6,
    difficulty: 'intermediate',
    type: 'scenario',
    prompt: {
      en: 'Scenario: A bilingual Hindi/English web portal shows garbled "???" symbols instead of Devanagari text. Which Presentation Layer encoding solves this?',
      hi: 'परिस्थिति: एक हिंदी/अंग्रेज़ी वेबसाइट पर हिंदी अक्षरों की जगह "???" दिख रहा है। प्रेजेंटेशन लेयर की कौन-सी एन्कोडिंग इसे ठीक करेगी?',
    },
    options: ['7-bit ASCII', 'UTF-8', 'ARP', 'ICMP'],
    correctAnswer: 'UTF-8',
    explanation: {
      en: 'UTF-8 supports the entire Unicode standard including Devanagari while staying backward-compatible with ASCII.',
      hi: 'UTF-8 अंग्रेज़ी और हिंदी (देवनागरी) सहित दुनिया की सभी लिपियों को सही ढंग से एन्कोड करता है।',
    },
  },
  // LAYER 5
  {
    id: 'q-l5-1',
    layer: 5,
    difficulty: 'beginner',
    type: 'mcq',
    prompt: {
      en: 'Which feature of the Session Layer allows a large file transfer to resume after a temporary disconnection instead of restarting from 0%?',
      hi: 'सेशन लेयर की कौन-सी सुविधा नेटवर्क टूटने पर बड़ी फ़ाइल को 0% के बजाय वहीं से दोबारा शुरू करने देती है?',
    },
    options: ['MAC Filtering', 'Synchronization Checkpoints', 'CRC-32 Trailer', 'TTL Hop Limit'],
    correctAnswer: 'Synchronization Checkpoints',
    explanation: {
      en: 'Session checkpoints place verified synchronization markers in the stream for clean recovery.',
      hi: 'सिंक्रोनाइज़ेशन चेकपॉइंट डेटा स्ट्रीम में सुरक्षित पड़ाव बनाते हैं।',
    },
  },
  {
    id: 'q-l5-2',
    layer: 5,
    difficulty: 'intermediate',
    type: 'identify_layer',
    prompt: {
      en: 'Identify the OSI Layer compared to a telephone call: dialing to open, holding/dialog control, and hanging up cleanly.',
      hi: 'उस OSI लेयर की पहचान करें जिसकी तुलना टेलीफ़ोन कॉल (शुरू करना, होल्ड करना, समाप्त करना) से की जाती है।',
    },
    options: [
      'Layer 5 — Session',
      'Layer 3 — Network',
      'Layer 2 — Data Link',
      'Layer 6 — Presentation',
    ],
    correctAnswer: 'Layer 5 — Session',
    explanation: {
      en: 'The Session Layer establishes, manages dialog control for, and terminates communication sessions.',
      hi: 'सेशन लेयर संवाद सत्र की स्थापना, नियंत्रण और समाप्ति करती है।',
    },
  },
  // LAYER 4
  {
    id: 'q-l4-1',
    layer: 4,
    difficulty: 'beginner',
    type: 'mcq',
    prompt: {
      en: 'What is the Protocol Data Unit (PDU) name at the Transport Layer for TCP?',
      hi: 'TCP के लिए ट्रांसपोर्ट लेयर की डेटा इकाई (PDU) का क्या नाम है?',
    },
    options: ['Frame', 'Packet', 'Segment', 'Bit'],
    correctAnswer: 'Segment',
    explanation: {
      en: 'Transport Layer encapsulates data into TCP Segments (or UDP Datagrams).',
      hi: 'ट्रांसपोर्ट लेयर पर TCP डेटा इकाई को सेगमेंट (Segment) कहा जाता है।',
    },
  },
  {
    id: 'q-l4-2',
    layer: 4,
    difficulty: 'intermediate',
    type: 'scenario',
    prompt: {
      en: 'Scenario: You are building a live multiplayer voice chat where a 200 ms retransmission delay is worse than dropping a tiny 20 ms audio frame. Which Layer 4 protocol fits best?',
      hi: 'परिस्थिति: आप लाइव वॉयस चैट बना रहे हैं जहाँ देरी के बजाय हल्का पैकेट छूट जाना बेहतर है। कौन-सा लेयर 4 प्रोटोकॉल चुनेंगे?',
    },
    options: ['TCP', 'UDP', 'SMTP', 'ARP'],
    correctAnswer: 'UDP',
    explanation: {
      en: 'UDP avoids handshake and retransmission delays, delivering minimal latency for live voice/video.',
      hi: 'UDP बिना हैंडशेक और रीट्रांसमिशन के न्यूनतम लेटेंसी पर लाइव ऑडियो/वीडियो पहुंचाता है।',
    },
  },
  {
    id: 'q-l4-3',
    layer: 4,
    difficulty: 'advanced',
    type: 'troubleshooting',
    prompt: {
      en: 'Troubleshooting: Ping to 10.20.0.10 succeeds and DNS resolves, but connecting to port 443 fails immediately with TCP RST. Which layer is the primary focus?',
      hi: 'ट्रबलशूटिंग: IP ping और DNS दोनों काम कर रहे हैं, लेकिन पोर्ट 443 पर TCP RST त्रुटि आ रही है। यह मुख्यतः किस लेयर का विषय है?',
    },
    options: [
      'Layer 1 — Physical',
      'Layer 2 — Data Link',
      'Layer 4 — Transport',
      'Layer 6 — Presentation',
    ],
    correctAnswer: 'Layer 4 — Transport',
    explanation: {
      en: 'TCP ports and RST/SYN handshakes belong to Layer 4 (Transport); L1–L3 are already verified healthy by ping.',
      hi: 'TCP पोर्ट और RST/SYN हैंडशेक लेयर 4 (ट्रांसपोर्ट) से संबंधित हैं।',
    },
  },
  // LAYER 3
  {
    id: 'q-l3-1',
    layer: 3,
    difficulty: 'beginner',
    type: 'fill_blank',
    prompt: {
      en: 'Fill in the blank: The 8-bit IPv4 field decremented by 1 at every router to prevent infinite routing loops is ____.',
      hi: 'रिक्त स्थान भरें: हर राउटर पर 1 कम होने वाला IPv4 फ़ील्ड जो अनंत लूप रोकता है, उसे ____ कहते हैं।',
    },
    correctAnswer: 'TTL',
    acceptableAnswers: ['ttl', 'time to live', 'time-to-live'],
    explanation: {
      en: 'TTL (Time To Live) expires at 0, causing the router to drop the packet and return an ICMP Time Exceeded notice.',
      hi: 'TTL (Time To Live) शून्य होने पर राउटर पैकेट हटा देता है ताकि वह अनंत चक्र में न घूमे।',
    },
  },
  {
    id: 'q-l3-2',
    layer: 3,
    difficulty: 'intermediate',
    type: 'mcq',
    prompt: {
      en: 'How many usable host IPv4 addresses exist in a /24 subnet (255.255.255.0)?',
      hi: '/24 सबनेट (255.255.255.0) में कितने उपयोग योग्य (usable) होस्ट IPv4 एड्रेस होते हैं?',
    },
    options: ['256', '254', '126', '510'],
    correctAnswer: '254',
    explanation: {
      en: 'A /24 subnet has 2^8 = 256 addresses minus 2 reserved (Network address .0 and Broadcast address .255) = 254 usable hosts.',
      hi: 'कुल 256 पतों में से नेटवर्क (.0) और ब्रॉडकास्ट (.255) घटाने पर 254 होस्ट एड्रेस बचते हैं।',
    },
  },
  {
    id: 'q-l3-3',
    layer: 3,
    difficulty: 'expert',
    type: 'troubleshooting',
    prompt: {
      en: 'Troubleshooting: PC-A (192.168.10.20/24) can reach PC-B (192.168.10.30/24) on the same switch, but cannot reach Server (10.50.1.5/24). What is the most likely Layer 3 issue?',
      hi: 'ट्रबलशूटिंग: PC-A उसी स्विच के PC-B तक पहुंच रहा है, लेकिन 10.50.1.5 सर्वर तक नहीं पहुंच पा रहा। संभावित लेयर 3 कारण क्या है?',
    },
    options: [
      'Broken RJ-45 connector on PC-A',
      'Missing or incorrect Default Gateway / Router route',
      'Wrong UTF-8 font encoding',
      'Switch CAM table disabled',
    ],
    correctAnswer: 'Missing or incorrect Default Gateway / Router route',
    explanation: {
      en: 'Same-subnet traffic uses Layer 2 switching directly, whereas reaching another subnet (10.50.1.0/24) requires a valid Layer 3 Default Gateway and routing entry.',
      hi: 'दूसरे सबनेट तक जाने के लिए सही डिफ़ॉल्ट गेटवे और राउटर रूट अनिवार्य है।',
    },
  },
  // LAYER 2
  {
    id: 'q-l2-1',
    layer: 2,
    difficulty: 'beginner',
    type: 'mcq',
    prompt: {
      en: 'Which device operates primarily at Layer 2 using a MAC address table to forward Ethernet frames only to the intended port?',
      hi: 'कौन-सा उपकरण लेयर 2 पर MAC एड्रेस टेबल का उपयोग करके फ़्रेम को केवल सही पोर्ट पर भेजता है?',
    },
    options: ['Repeater', 'Hub', 'Network Switch', 'Modem'],
    correctAnswer: 'Network Switch',
    explanation: {
      en: 'A Layer 2 Switch learns source MAC addresses per port and isolates collision domains.',
      hi: 'नेटवर्क स्विच हर पोर्ट का MAC एड्रेस सीखकर सीधे लक्ष्य पोर्ट पर फ़्रेम भेजता है।',
    },
  },
  {
    id: 'q-l2-2',
    layer: 2,
    difficulty: 'intermediate',
    type: 'true_false',
    prompt: {
      en: 'True or False: The Data Link Layer appends a CRC (Frame Check Sequence) trailer to detect corrupted bits inside a received frame.',
      hi: 'सही या गलत: डेटा लिंक लेयर खराब बिट्स का पता लगाने के लिए फ़्रेम के अंत में CRC ट्रेलर जोड़ती है।',
    },
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: {
      en: 'True! Ethernet frames include a 32-bit CRC FCS trailer; if the recomputed CRC does not match, the corrupted frame is discarded.',
      hi: 'सही! CRC-32 ट्रेलर फ़्रेम में हुई किसी भी बिट त्रुटि को तुरंत पकड़ लेता है।',
    },
  },
  {
    id: 'q-l2-3',
    layer: 2,
    difficulty: 'advanced',
    type: 'match',
    prompt: {
      en: 'Match each networking protocol or concept with its correct OSI Layer:',
      hi: 'प्रत्येक नेटवर्किंग प्रोटोकॉल या अवधारणा को उसकी सही OSI लेयर से मिलाएं:',
    },
    matchPairs: [
      { left: 'HTTP & DNS', right: 'Layer 7 — Application' },
      { left: 'TCP & UDP Ports', right: 'Layer 4 — Transport' },
      { left: 'IPv4 & Routers', right: 'Layer 3 — Network' },
      { left: 'MAC & Ethernet Switch', right: 'Layer 2 — Data Link' },
    ],
    correctAnswer: 'MATCH',
    explanation: {
      en: 'HTTP/DNS = L7, TCP/UDP = L4, IPv4/Routers = L3, MAC/Switches = L2.',
      hi: 'HTTP/DNS = L7, TCP/UDP = L4, IPv4/राउटर = L3, MAC/स्विच = L2।',
    },
  },
  // LAYER 1
  {
    id: 'q-l1-1',
    layer: 1,
    difficulty: 'beginner',
    type: 'mcq',
    prompt: {
      en: 'Which transmission medium carries raw binary bits as laser light pulses and is immune to electromagnetic interference (EMI)?',
      hi: 'कौन-सा माध्यम बाइनरी बिट्स को प्रकाश तरंगों के रूप में भेजता है और विद्युत हस्तक्षेप (EMI) से मुक्त है?',
    },
    options: ['Cat5e Copper UTP', 'Coaxial Cable', 'Optical Fiber Cable', '2.4 GHz Wi-Fi'],
    correctAnswer: 'Optical Fiber Cable',
    explanation: {
      en: 'Optical fiber transmits photons inside glass strands, making it immune to electrical noise and ideal for long distances.',
      hi: 'ऑप्टिकल फ़ाइबर कांच के रेशों में लेज़र रोशनी से डेटा भेजता है और EMI से पूरी तरह सुरक्षित है।',
    },
  },
  {
    id: 'q-l1-2',
    layer: 1,
    difficulty: 'intermediate',
    type: 'identify_layer',
    prompt: {
      en: 'Identify the OSI Layer where a Hub, Repeater, RJ-45 connector, and raw 0/1 voltage pulses operate.',
      hi: 'उस OSI लेयर की पहचान करें जहाँ हब, रिपीटर, RJ-45 कनेक्टर और 0/1 वोल्टेज पल्स काम करते हैं।',
    },
    options: [
      'Layer 1 — Physical',
      'Layer 2 — Data Link',
      'Layer 3 — Network',
      'Layer 5 — Session',
    ],
    correctAnswer: 'Layer 1 — Physical',
    explanation: {
      en: 'Layer 1 governs physical connectors, cables, hubs, repeaters, and raw signaling of 0s and 1s.',
      hi: 'लेयर 1 (फ़िज़िकल) केबल, हब, रिपीटर और भौतिक बिट सिग्नल को नियंत्रित करती है।',
    },
  },
  {
    id: 'q-l1-3',
    layer: 1,
    difficulty: 'expert',
    type: 'match',
    prompt: {
      en: 'Match each Protocol Data Unit (PDU) to its exact OSI Layer:',
      hi: 'प्रत्येक प्रोटोकॉल डेटा यूनिट (PDU) को उसकी सही OSI लेयर से मिलाएं:',
    },
    matchPairs: [
      { left: 'Bits (0s & 1s)', right: 'Layer 1 — Physical' },
      { left: 'Frame', right: 'Layer 2 — Data Link' },
      { left: 'Packet', right: 'Layer 3 — Network' },
      { left: 'Segment', right: 'Layer 4 — Transport' },
    ],
    correctAnswer: 'MATCH',
    explanation: {
      en: 'From bottom to top: L1 Bits → L2 Frame → L3 Packet → L4 Segment → L5–L7 Data.',
      hi: 'नीचे से ऊपर: L1 बिट्स → L2 फ़्रेम → L3 पैकेट → L4 सेगमेंट।',
    },
  },
  {
    id: 'q-l7-4',
    layer: 7,
    difficulty: 'expert',
    type: 'scenario',
    prompt: {
      en: 'Expert Check: In real-world Internet engineering (TCP/IP), why is it inaccurate to claim HTTPS strictly belongs only to OSI Layer 7?',
      hi: 'विशेषज्ञ प्रश्न: वास्तविक इंटरनेट (TCP/IP) में यह कहना क्यों अधूरा है कि HTTPS केवल OSI लेयर 7 का हिस्सा है?',
    },
    options: [
      'Because HTTPS combines HTTP (L7), TLS encryption/formatting (conceptually L6), and session resumption (conceptually L5) directly over TCP (L4)',
      'Because HTTPS bypasses IP addresses entirely',
      'Because HTTPS only operates on Layer 2 switches',
      'Because HTTPS never uses port numbers',
    ],
    correctAnswer:
      'Because HTTPS combines HTTP (L7), TLS encryption/formatting (conceptually L6), and session resumption (conceptually L5) directly over TCP (L4)',
    explanation: {
      en: 'Real-world protocols do not map 1-to-1 to OSI layers; HTTPS runs HTTP over TLS over TCP, spanning conceptual OSI Layers 5, 6, and 7.',
      hi: 'वास्तविक प्रोटोकॉल 1-to-1 OSI परतों में नहीं बंटते; HTTPS एक साथ HTTP (L7), TLS एन्क्रिप्शन (L6) और सेशन (L5) को TCP पर चलाता है।',
    },
  },
];
