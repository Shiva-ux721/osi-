import { TroubleshootingScenario } from '../types/osi';

export const TROUBLESHOOTING_SCENARIOS: TroubleshootingScenario[] = [
  {
    id: 'ts-cable',
    title: { en: 'Broken Ethernet Patch Cable', hi: 'खराब या कटा हुआ ईथरनेट केबल' },
    difficulty: 'standard',
    symptom: {
      en: 'Workstation PC-01 shows "No Network Cable Plugged In". Switch Port Gi0/1 LED is completely dark and zero packets leave the NIC.',
      hi: 'कंप्यूटर PC-01 पर "No Network Cable Plugged In" दिख रहा है। स्विच के पोर्ट की लाइट बंद है और कोई सिग्नल नहीं जा रहा।',
    },
    networkSummary: 'PC-01 (192.168.10.15) ── [Cat6 UTP] ── SW-01 ── R1 ── Web Server',
    visualFaultType: 'cable_cut',
    faults: [
      {
        id: 'f-cable',
        layer: 1,
        faultType: 'Physical Media Failure',
        cause: {
          en: 'Pair 1-2 inside the Cat6 patch cable is severed near the RJ-45 crimp, preventing electrical link pulses (FLP) from establishing carrier sense.',
          hi: 'Cat6 केबल के अंदर तांबे के तार RJ-45 कनेक्टर के पास से टूट गए हैं, जिससे विद्युत सिग्नल नहीं बन पा रहा।',
        },
        fixActionLabel: { en: 'Replace Cat6 Patch Cable', hi: 'नया Cat6 केबल लगाएं' },
        solutionExplanation: {
          en: 'Replacing the faulty patch cable restores Layer 1 physical carrier link (1000 Mbps Full-Duplex) and immediate connectivity.',
          hi: 'खराब केबल बदलने से लेयर 1 का भौतिक लिंक तुरंत बहाल हो जाता है और डेटा प्रवाह शुरू हो जाता है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'cable-test gi0/1',
        label: 'Cable Tester',
        brokenOutput: 'Pair A (1-2): OPEN FAULT at 1.4m\nPair B (3-6): OK\nLink Carrier: DOWN (0 Mbps)',
        fixedOutput: 'Pair A (1-2): OK\nPair B (3-6): OK\nPair C (4-5): OK\nPair D (7-8): OK\nLink Carrier: UP (1000BASE-T Full-Duplex)',
      },
      {
        command: 'ping 192.168.10.1',
        label: 'Ping Gateway',
        brokenOutput: 'PING 192.168.10.1: transmit failed. General failure (NIC link down).',
        fixedOutput: 'Reply from 192.168.10.1: bytes=32 time=0.6ms TTL=64\nReply from 192.168.10.1: bytes=32 time=0.5ms TTL=64\n0% packet loss.',
      },
    ],
  },
  {
    id: 'ts-ip',
    title: { en: 'Incorrect IP Address / Subnet Mismatch', hi: 'गलत IP एड्रेस और सबनेट मास्क' },
    difficulty: 'standard',
    symptom: {
      en: 'PC-02 has a green switch link light, yet cannot reach the Default Gateway (192.168.10.1) or any office server.',
      hi: 'PC-02 की केबल लाइट हरी है, लेकिन वह डिफ़ॉल्ट गेटवे (192.168.10.1) या किसी सर्वर तक नहीं पहुंच पा रहा।',
    },
    networkSummary: 'PC-02 (192.168.99.44/24 — WRONG SUBNET) ── SW-01 ── R1 (192.168.10.1/24)',
    visualFaultType: 'wrong_ip',
    faults: [
      {
        id: 'f-ip',
        layer: 3,
        faultType: 'Logical IP Subnet Mismatch',
        cause: {
          en: 'PC-02 was manually configured with 192.168.99.44/24 instead of the office 192.168.10.0/24 subnet, so it cannot ARP for or route through gateway 192.168.10.1.',
          hi: 'PC-02 में गलत सबनेट (192.168.99.44) सेट है, जबकि ऑफिस नेटवर्क 192.168.10.0/24 पर है।',
        },
        fixActionLabel: { en: 'Assign 192.168.10.44/24 & Gateway 192.168.10.1', hi: 'सही IP 192.168.10.44/24 सेट करें' },
        solutionExplanation: {
          en: 'Reconfiguring PC-02 into 192.168.10.0/24 aligns Layer 3 logical addressing with the gateway router.',
          hi: 'सही सबनेट में IP सेट करते ही लेयर 3 राउटिंग काम करने लगती है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'ipconfig /all',
        label: 'IP Config',
        brokenOutput: 'IPv4 Address : 192.168.99.44\nSubnet Mask  : 255.255.255.0\nDefault GW   : 192.168.10.1 (UNREACHABLE SUBNET)',
        fixedOutput: 'IPv4 Address : 192.168.10.44\nSubnet Mask  : 255.255.255.0\nDefault GW   : 192.168.10.1 (VALID)',
      },
      {
        command: 'ping 192.168.10.1',
        label: 'Ping Gateway',
        brokenOutput: 'PING 192.168.10.1: Destination host unreachable (4 packets lost).',
        fixedOutput: 'Reply from 192.168.10.1: bytes=32 time=0.8ms TTL=64\nPackets: Sent = 4, Received = 4, Lost = 0.',
      },
    ],
  },
  {
    id: 'ts-mac',
    title: { en: 'Duplicate / Spoofed MAC Address Conflict', hi: 'डुप्लिकेट MAC एड्रेस टकराव' },
    difficulty: 'standard',
    symptom: {
      en: 'Traffic to Workstation PC-03 flaps erratically every few seconds; the switch logs constant MAC-flapping alerts between ports Gi0/2 and Gi0/4.',
      hi: 'PC-03 का नेटवर्क हर कुछ सेकंड में बार-बार कट रहा है और स्विच पोर्ट 2 व 4 के बीच MAC-flapping चेतावनी दे रहा है।',
    },
    networkSummary: 'PC-03 (02:1A:4F:AA:BB:CC) & Rogue VM (02:1A:4F:AA:BB:CC) ── SW-01',
    visualFaultType: 'mac_conflict',
    faults: [
      {
        id: 'f-mac',
        layer: 2,
        faultType: 'MAC Address Collision',
        cause: {
          en: 'Two hosts on the same LAN broadcast domain share identical MAC 02:1A:4F:AA:BB:CC, causing the Layer 2 switch CAM table to flip ports continuously.',
          hi: 'एक ही LAN में दो डिवाइस का MAC एड्रेस बिल्कुल एक जैसा हो गया है, जिससे स्विच की MAC टेबल बार-बार भ्रमित हो रही है।',
        },
        fixActionLabel: { en: 'Assign Unique Unicast MAC (02:1A:4F:AA:BB:DD)', hi: 'यूनिक MAC एड्रेस असाइन करें' },
        solutionExplanation: {
          en: 'Restoring a unique 48-bit MAC stabilizes the switch CAM table and eliminates Layer 2 frame misdelivery.',
          hi: 'अलग और यूनिक MAC एड्रेस देने से स्विच की CAM टेबल स्थिर हो जाती है और फ़्रेम सही पोर्ट पर जाते हैं।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'show mac-address-table',
        label: 'Switch MAC Table',
        brokenOutput: '%SW_MATM-4-MACFLAP_NOTIF: Host 02:1A:4F:AA:BB:CC flapping between port Gi0/2 and Gi0/4!',
        fixedOutput: 'Gi0/2 -> 02:1A:4F:AA:BB:CC (STATIC/OK)\nGi0/4 -> 02:1A:4F:AA:BB:DD (DYNAMIC/OK)\n0 flap events.',
      },
      {
        command: 'arp -a',
        label: 'ARP Cache',
        brokenOutput: '192.168.10.22  02:1A:4F:AA:BB:CC  (CONFLICT DETECTED)\n192.168.10.25  02:1A:4F:AA:BB:CC  (CONFLICT DETECTED)',
        fixedOutput: '192.168.10.22  02:1A:4F:AA:BB:CC  dynamic\n192.168.10.25  02:1A:4F:AA:BB:DD  dynamic',
      },
    ],
  },
  {
    id: 'ts-dns',
    title: { en: 'DNS Resolution Failure', hi: 'DNS नाम-रिज़ॉल्यूशन विफलता' },
    difficulty: 'standard',
    symptom: {
      en: 'Users can ping 93.184.216.34 directly with 12 ms latency, but typing "portal.osi-lab.edu" in the browser fails with ERR_NAME_NOT_RESOLVED.',
      hi: 'सीधे IP एड्रेस (93.184.216.34) पर ping सफल है, लेकिन ब्राउज़र में वेबसाइट का नाम डालने पर ERR_NAME_NOT_RESOLVED आता है।',
    },
    networkSummary: 'PC-01 ── SW-01 ── R1 ── DNS (192.168.10.250 — UNREACHABLE) / Web (93.184.216.34)',
    visualFaultType: 'dns_fail',
    faults: [
      {
        id: 'f-dns',
        layer: 7,
        faultType: 'Misconfigured DNS Resolver',
        cause: {
          en: 'Lower layers (L1–L4) work fine, as proven by IP ping. However, the client points to a decommissioned DNS server (192.168.10.250), breaking Layer 7 name resolution.',
          hi: 'नीचे की परतें (L1–L4) सही हैं, लेकिन कंप्यूटर एक बंद हो चुके DNS सर्वर की ओर इशारा कर रहा है।',
        },
        fixActionLabel: { en: 'Point DNS Resolver to 8.8.8.8 / 192.168.10.53', hi: 'सही DNS सर्वर (192.168.10.53) सेट करें' },
        solutionExplanation: {
          en: 'Updating the DNS resolver restores Layer 7 hostname-to-IP translation so browsers load websites by domain name.',
          hi: 'सही DNS सर्वर जोड़ते ही डोमेन नाम तुरंत IP एड्रेस में बदलने लगते हैं।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'ping 93.184.216.34',
        label: 'Ping IP Directly',
        brokenOutput: 'Reply from 93.184.216.34: bytes=32 time=12ms TTL=56 (L1-L3 HEALTHY)',
        fixedOutput: 'Reply from 93.184.216.34: bytes=32 time=12ms TTL=56 (L1-L3 HEALTHY)',
      },
      {
        command: 'nslookup portal.osi-lab.edu',
        label: 'DNS Lookup',
        brokenOutput: 'DNS request timed out (server 192.168.10.250 unreachable on UDP/53).',
        fixedOutput: 'Server: 192.168.10.53\nName: portal.osi-lab.edu\nAddress: 93.184.216.34 (RESOLVED in 4ms)',
      },
    ],
  },
  {
    id: 'ts-router',
    title: { en: 'Core Router Interface Failure', hi: 'राउटर इंटरफ़ेस विफलता' },
    difficulty: 'standard',
    symptom: {
      en: 'All office PCs can share files with each other on the local LAN, but nobody can reach the external Web Server in Subnet 10.20.0.0/24.',
      hi: 'ऑफिस के सभी कंप्यूटर आपस में जुड़ रहे हैं, लेकिन कोई भी बाहरी नेटवर्क (10.20.0.0/24) के सर्वर तक नहीं पहुंच पा रहा।',
    },
    networkSummary: 'LAN (192.168.10.0/24) ── SW-01 ── [X] R1 (WAN DOWN) ── Server (10.20.0.10)',
    visualFaultType: 'router_down',
    faults: [
      {
        id: 'f-router',
        layer: 3,
        faultType: 'Router Forwarding / WAN Route Down',
        cause: {
          en: 'Local Layer 2 switching works, but Router R1 WAN interface Gi0/1 is administratively shut down and its static route to 10.20.0.0/24 is missing.',
          hi: 'लोकल स्विच काम कर रहा है, लेकिन राउटर R1 का बाहरी इंटरफ़ेस बंद है और 10.20.0.0/24 का रूट मौजूद नहीं है।',
        },
        fixActionLabel: { en: 'Bring Up R1 WAN Interface & Restore Route', hi: 'राउटर इंटरफ़ेस और रूट चालू करें' },
        solutionExplanation: {
          en: 'Enabling R1 WAN interface and restoring the routing table entry resumes inter-network Layer 3 forwarding.',
          hi: 'राउटर इंटरफ़ेस और राउटिंग टेबल बहाल होते ही दोनों नेटवर्कों के बीच संचार शुरू हो जाता है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'traceroute 10.20.0.10',
        label: 'Traceroute',
        brokenOutput: '1  192.168.10.1  0.7ms\n2  * * * Destination Net Unreachable (R1 WAN down)',
        fixedOutput: '1  192.168.10.1  0.7ms\n2  10.20.0.10    3.2ms (REACHED)',
      },
      {
        command: 'show ip route',
        label: 'Router Table',
        brokenOutput: 'C  192.168.10.0/24 via Gi0/0\n[NO ROUTE TO 10.20.0.0/24 — Gi0/1 admin down]',
        fixedOutput: 'C  192.168.10.0/24 via Gi0/0\nC  10.20.0.0/24    via Gi0/1 (UP)',
      },
    ],
  },
  {
    id: 'ts-loss',
    title: { en: 'Severe Packet Loss & TCP Stalls', hi: 'अत्यधिक पैकेट लॉस और TCP रुकावट' },
    difficulty: 'standard',
    symptom: {
      en: 'Video calls freeze constantly and file downloads crawl at 40 KB/s with 35% packet loss and constant TCP retransmissions.',
      hi: 'वीडियो कॉल बार-बार रुक रही है और फ़ाइल डाउनलोड बहुत धीमी है — 35% पैकेट रास्ते में खो रहे हैं।',
    },
    networkSummary: 'PC-01 ── SW-01 ── [Duplex Mismatch / Congested Queue: 35% Loss] ── R1 ── Server',
    visualFaultType: 'packet_loss',
    faults: [
      {
        id: 'f-loss',
        layer: 4,
        faultType: 'Transport Retransmission Collapse from Link Loss',
        cause: {
          en: 'A duplex mismatch and saturated router egress queue drop 35% of frames, triggering aggressive TCP congestion window back-offs and repeated segment retransmissions at Layer 4.',
          hi: 'लिंक कंजेशन और डुप्लेक्स मिसमैच के कारण 35% पैकेट ड्रॉप हो रहे हैं, जिससे लेयर 4 पर TCP बार-बार सेगमेंट रीट्रांसमिट कर रहा है।',
        },
        fixActionLabel: { en: 'Enable Full-Duplex Auto-Negotiation & QoS Queueing', hi: 'फ़ुल-डुप्लेक्स और QoS क्यू सुधारें' },
        solutionExplanation: {
          en: 'Eliminating duplex collisions and enabling fair QoS queueing drops packet loss to 0% and lets TCP scale smoothly.',
          hi: 'डुप्लेक्स सही करने और QoS चालू करने से पैकेट लॉस 0% हो जाता है और TCP पूरी गति से चलता है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'ping -c 10 10.20.0.10',
        label: 'Loss Probe',
        brokenOutput: '10 packets transmitted, 6 received, 40% packet loss, rtt avg = 148ms',
        fixedOutput: '10 packets transmitted, 10 received, 0% packet loss, rtt avg = 4.2ms',
      },
      {
        command: 'netstat -s | grep retrans',
        label: 'TCP Stats',
        brokenOutput: 'TCP Segments Retransmitted: 1,482 (CRITICAL)\nCongestion Window: throttled to 2 MSS',
        fixedOutput: 'TCP Segments Retransmitted: 0 (HEALTHY)\nCongestion Window: 64 MSS nominal',
      },
    ],
  },
  {
    id: 'ts-latency',
    title: { en: 'High Network Latency & Suboptimal Routing', hi: 'अधिक नेटवर्क लेटेंसी और लंबा रूट' },
    difficulty: 'standard',
    symptom: {
      en: 'Data reaches the server with 0% packet loss, yet round-trip latency spiked from 8 ms to 420 ms, ruining interactive applications.',
      hi: 'पैकेट लॉस 0% है, लेकिन रिस्पॉन्स समय 8 ms से बढ़कर 420 ms हो गया है जिससे ऐप्स बहुत सुस्त लग रहे हैं।',
    },
    networkSummary: 'PC-01 ── R1 ── [Detour via 7 Congested Hops] ── Server',
    visualFaultType: 'high_latency',
    faults: [
      {
        id: 'f-latency',
        layer: 3,
        faultType: 'Suboptimal Routing Metric / Bufferbloat',
        cause: {
          en: 'An accidental high OSPF cost on the direct fiber link forced Layer 3 routers to detour traffic through a slow 400 ms satellite backup path.',
          hi: 'सीधे फ़ाइबर लिंक पर गलत राउटिंग कॉस्ट सेट होने से राउटर सारा ट्रैफ़िक धीमे बैकअप रास्ते से भेज रहे हैं।',
        },
        fixActionLabel: { en: 'Restore OSPF Metric on Direct Fiber Route', hi: 'सीधे फ़ाइबर रूट का OSPF मेट्रिक सही करें' },
        solutionExplanation: {
          en: 'Correcting the OSPF path cost immediately redirects Layer 3 forwarding back onto the 6 ms direct fiber link.',
          hi: 'OSPF कॉस्ट ठीक करते ही पैकेट वापस तेज़ 6 ms वाले फ़ाइबर मार्ग से जाने लगते हैं।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'traceroute 10.20.0.10',
        label: 'Traceroute Hops',
        brokenOutput: '1  192.168.10.1  1ms\n2  172.16.99.1   185ms (Backup Link)\n3  172.16.99.9   418ms\n4  10.20.0.10    422ms',
        fixedOutput: '1  192.168.10.1  1ms\n2  10.20.0.10    6.4ms (Direct Fiber)',
      },
    ],
  },
  {
    id: 'ts-port',
    title: { en: 'Incorrect Port / Firewall Blocking HTTPS', hi: 'गलत पोर्ट कॉन्फ़िगरेशन / फ़ायरवॉल ब्लॉक' },
    difficulty: 'standard',
    symptom: {
      en: 'DNS resolves and ping succeeds, but connecting to https://app.osi-lab.edu hangs while SSH on port 22 still works.',
      hi: 'DNS और ping दोनों सही हैं और पोर्ट 22 (SSH) चल रहा है, लेकिन पोर्ट 443 पर HTTPS वेबसाइट नहीं खुल रही।',
    },
    networkSummary: 'PC-01 ── R1 [ACL DENY TCP/443] ── Web Server (:443)',
    visualFaultType: 'wrong_port',
    faults: [
      {
        id: 'f-port',
        layer: 4,
        faultType: 'Transport Port Blocked by ACL',
        cause: {
          en: 'A firewall Access Control List (ACL) is dropping destination TCP Port 443 segments while allowing ICMP and TCP Port 22.',
          hi: 'फ़ायरवॉल नियम TCP पोर्ट 443 के ट्रैफ़िक को रोक रहा है जबकि अन्य पोर्ट खुले हैं।',
        },
        fixActionLabel: { en: 'Allow TCP Destination Port 443 on Firewall', hi: 'फ़ायरवॉल पर TCP पोर्ट 443 की अनुमति दें' },
        solutionExplanation: {
          en: 'Permitting TCP/443 at Layer 4 allows HTTPS segments to reach the web server daemon.',
          hi: 'TCP पोर्ट 443 खुलते ही वेब ब्राउज़र सर्वर से सुरक्षित रूप से जुड़ जाता है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'nc -zv app.osi-lab.edu 443',
        label: 'Port Probe (443)',
        brokenOutput: 'Connection to app.osi-lab.edu 443 port [tcp/https] timed out (FILTERED BY ACL).',
        fixedOutput: 'Connection to app.osi-lab.edu 443 port [tcp/https] succeeded!',
      },
      {
        command: 'nc -zv app.osi-lab.edu 22',
        label: 'Port Probe (22)',
        brokenOutput: 'Connection to app.osi-lab.edu 22 port [tcp/ssh] succeeded!',
        fixedOutput: 'Connection to app.osi-lab.edu 22 port [tcp/ssh] succeeded!',
      },
    ],
  },
  {
    id: 'ts-tcp',
    title: { en: 'TCP 3-Way Handshake Failure (RST)', hi: 'TCP कनेक्शन विफलता (RST रिसेट)' },
    difficulty: 'standard',
    symptom: {
      en: 'Every attempt to connect to Database Server port 5432 fails instantly with "Connection Refused" (TCP RST packet).',
      hi: 'डेटाबेस सर्वर के पोर्ट 5432 से जुड़ते ही तुरंत "Connection Refused" (TCP RST) त्रुटि आ जाती है।',
    },
    networkSummary: 'App Client ── SW-01 ── DB Server (Port 5432 NOT LISTENING)',
    visualFaultType: 'tcp_fail',
    faults: [
      {
        id: 'f-tcp',
        layer: 4,
        faultType: 'TCP SYN Rejected with RST (Service Socket Closed)',
        cause: {
          en: 'The client sends TCP SYN to port 5432, and the server kernel immediately answers with TCP RST/ACK because the listener socket crashed and is no longer bound to port 5432.',
          hi: 'क्लाइंट SYN भेजता है लेकिन सर्वर पर पोर्ट 5432 की सेवा बंद होने के कारण ऑपरेटिंग सिस्टम तुरंत TCP RST (रिसेट) वापस भेज देता है।',
        },
        fixActionLabel: { en: 'Restart Service Listener on TCP Port 5432', hi: 'पोर्ट 5432 पर सर्वर सेवा पुनः प्रारंभ करें' },
        solutionExplanation: {
          en: 'Binding the service back to TCP/5432 allows the Layer 4 SYN → SYN-ACK → ACK handshake to complete cleanly.',
          hi: 'पोर्ट 5432 पर सेवा शुरू होते ही TCP 3-वे हैंडशेक सफलतापूर्वक पूरा हो जाता है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'tcpdump port 5432',
        label: 'Packet Capture',
        brokenOutput: '10:01:02.114 Client.51204 > DB.5432: Flags [S] seq 1001\n10:01:02.115 DB.5432 > Client.51204: Flags [R.] ack 1002 (RESET)',
        fixedOutput: '10:02:10.011 Client.51209 > DB.5432: Flags [S] seq 2001\n10:02:10.012 DB.5432 > Client.51209: Flags [S.] ack 2002\n10:02:10.013 Client.51209 > DB.5432: Flags [.] ESTABLISHED',
      },
    ],
  },
  {
    id: 'ts-wifi',
    title: { en: 'Wireless RF Interference & Weak SNR', hi: 'वायरलेस सिग्नल हस्तक्षेप (Wi-Fi Interference)' },
    difficulty: 'standard',
    symptom: {
      en: 'Laptops in the conference wing suffer random Wi-Fi disconnects and drop to 6 Mbps whenever nearby equipment operates on 2.4 GHz Channel 6.',
      hi: 'लैपटॉप का Wi-Fi बार-बार डिस्कनेक्ट होता है और 2.4 GHz चैनल 6 पर भारी हस्तक्षेप के कारण स्पीड 6 Mbps तक गिर जाती है।',
    },
    networkSummary: 'Laptops ~~ [2.4 GHz Ch6 — -86 dBm Noise Floor] ~~ WAP-01 ── SW-01',
    visualFaultType: 'wifi_interference',
    faults: [
      {
        id: 'f-wifi',
        layer: 1,
        faultType: 'RF Co-Channel Interference & Noise',
        cause: {
          en: 'Overlapping 2.4 GHz channels and non-Wi-Fi RF noise degrade Layer 1 Signal-to-Noise Ratio (SNR < 8 dB), forcing constant physical frame retries.',
          hi: '2.4 GHz बैंड पर भारी रेडियो शोर और ओवरलैपिंग चैनल से लेयर 1 का सिग्नल-टू-नॉइज़ अनुपात बहुत खराब हो गया है।',
        },
        fixActionLabel: { en: 'Migrate WAP to Clean 5 GHz Channel 36', hi: 'WAP को साफ़ 5 GHz चैनल 36 पर शिफ्ट करें' },
        solutionExplanation: {
          en: 'Switching to non-overlapping 5 GHz Channel 36 raises SNR to 38 dB and restores stable 866 Mbps Wi-Fi.',
          hi: 'साफ़ 5 GHz चैनल पर जाते ही सिग्नल की गुणवत्ता और गति तुरंत स्थिर हो जाती है।',
        },
      },
    ],
    diagnostics: [
      {
        command: 'rf-scan --band all',
        label: 'RF Spectrum Scan',
        brokenOutput: '2.4 GHz Ch6: RSSI -69 dBm | Noise -75 dBm | SNR 6 dB (SEVERE INTERFERENCE)\nRetry Rate: 62%',
        fixedOutput: '5 GHz Ch36: RSSI -54 dBm | Noise -92 dBm | SNR 38 dB (OPTIMAL)\nRetry Rate: 1.2%',
      },
    ],
  },
  // ADVANCED MULTI-FAULT CHALLENGES
  {
    id: 'ts-multi-1',
    title: { en: 'Multi-Fault Challenge 1: Campus Outage (L1 + L7)', hi: 'मल्टी-फ़ॉल्ट चुनौती 1: कैंपस नेटवर्क ठप (L1 + L7)' },
    difficulty: 'advanced',
    isMultiFault: true,
    symptom: {
      en: 'A lab workstation has zero link light AND even after restoring the link, web domains fail to resolve while direct IP pings succeed.',
      hi: 'लैब कंप्यूटर पर लिंक लाइट बंद है, और केबल ठीक करने के बाद भी वेबसाइट के नाम नहीं खुलते जबकि IP ping काम करता है।',
    },
    networkSummary: 'Lab PC ── [Damaged Cable] ── SW-01 ── R1 ── [Wrong DNS 10.0.0.250]',
    visualFaultType: 'multi_fault',
    faults: [
      {
        id: 'mf1-l1',
        layer: 1,
        faultType: 'Layer 1 Damaged Ethernet Cable',
        cause: {
          en: 'Fault 1 (Layer 1): Broken wire pair prevents NIC physical link up.',
          hi: 'दोष 1 (लेयर 1): खराब केबल के कारण भौतिक कनेक्शन बंद है।',
        },
        fixActionLabel: { en: 'Fix L1: Replace Severed Patch Cable', hi: 'L1 सुधार: नया ईथरनेट केबल लगाएं' },
        solutionExplanation: {
          en: 'Physical carrier link is now UP at 1 Gbps.',
          hi: 'भौतिक लिंक अब 1 Gbps पर चालू हो गया है।',
        },
      },
      {
        id: 'mf1-l7',
        layer: 7,
        faultType: 'Layer 7 DNS Resolver Misconfiguration',
        cause: {
          en: 'Fault 2 (Layer 7): Client DNS points to unreachable host 10.0.0.250.',
          hi: 'दोष 2 (लेयर 7): DNS सर्वर का पता गलत सेट है।',
        },
        fixActionLabel: { en: 'Fix L7: Update DNS Server to 192.168.10.53', hi: 'L7 सुधार: सही DNS सर्वर सेट करें' },
        solutionExplanation: {
          en: 'Both Layer 1 and Layer 7 faults resolved — bottom-up OSI troubleshooting complete!',
          hi: 'लेयर 1 और लेयर 7 दोनों दोष दूर हो गए — बॉटम-अप ट्रबलशूटिंग सफल!',
        },
      },
    ],
    diagnostics: [
      {
        command: 'cable-test & nslookup',
        label: 'Full Stack Probe',
        brokenOutput: '[L1] Cable Pair 3-6: OPEN FAULT\n[L7] DNS Server 10.0.0.250: TIMEOUT',
        fixedOutput: '[L1] Cable Pairs 1-8: PASS (1000BASE-T)\n[L7] DNS portal.osi-lab.edu -> 93.184.216.34 OK',
      },
    ],
  },
  {
    id: 'ts-multi-2',
    title: { en: 'Multi-Fault Challenge 2: Cloud App Unreachable (L3 + L4)', hi: 'मल्टी-फ़ॉल्ट चुनौती 2: क्लाउड ऐप अनुपलब्ध (L3 + L4)' },
    difficulty: 'advanced',
    isMultiFault: true,
    symptom: {
      en: 'Workstation cannot leave its local VLAN due to wrong subnet mask AND the corporate firewall also blocks TCP Port 443.',
      hi: 'कंप्यूटर गलत सबनेट मास्क के कारण गेटवे तक नहीं जा पाता और फ़ायरवॉल ने TCP पोर्ट 443 भी ब्लॉक कर रखा है।',
    },
    networkSummary: 'PC (192.168.50.9/24 — Wrong Subnet) ── R1 [DENY TCP/443] ── Cloud Server',
    visualFaultType: 'multi_fault',
    faults: [
      {
        id: 'mf2-l3',
        layer: 3,
        faultType: 'Layer 3 Subnet Misconfiguration',
        cause: {
          en: 'Fault 1 (Layer 3): PC is on 192.168.50.0/24 instead of gateway subnet 192.168.10.0/24.',
          hi: 'दोष 1 (लेयर 3): कंप्यूटर गलत सबनेट में कॉन्फ़िगर है।',
        },
        fixActionLabel: { en: 'Fix L3: Set IP 192.168.10.55/24', hi: 'L3 सुधार: सही IP 192.168.10.55/24 सेट करें' },
        solutionExplanation: {
          en: 'Layer 3 routing to the cloud subnet is restored.',
          hi: 'लेयर 3 राउटिंग बहाल हो गई।',
        },
      },
      {
        id: 'mf2-l4',
        layer: 4,
        faultType: 'Layer 4 Firewall Blocking TCP/443',
        cause: {
          en: 'Fault 2 (Layer 4): Firewall ACL drops HTTPS segments destined for TCP port 443.',
          hi: 'दोष 2 (लेयर 4): फ़ायरवॉल TCP पोर्ट 443 रोक रहा है।',
        },
        fixActionLabel: { en: 'Fix L4: Permit TCP Port 443 in ACL', hi: 'L4 सुधार: फ़ायरवॉल पर TCP पोर्ट 443 खोलें' },
        solutionExplanation: {
          en: 'Both L3 routing and L4 HTTPS transport now succeed end-to-end!',
          hi: 'लेयर 3 और लेयर 4 दोनों सुधरने के बाद क्लाउड ऐप पूरी तरह काम कर रहा है!',
        },
      },
    ],
    diagnostics: [
      {
        command: 'ping & nc -zv cloud 443',
        label: 'L3 + L4 Diagnostics',
        brokenOutput: '[L3] Gateway 192.168.10.1 unreachable from 192.168.50.9\n[L4] TCP/443 filtered by R1 ACL',
        fixedOutput: '[L3] Ping Cloud Server 10.20.0.10: 5.1ms OK\n[L4] TCP/443 Handshake: ESTABLISHED',
      },
    ],
  },
];
