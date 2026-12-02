import { OsiLayerData } from '../types/osi';

export const OSI_LAYERS: OsiLayerData[] = [
  {
    id: 7,
    key: 'application',
    name: { en: 'Application Layer', hi: 'एप्लिकेशन लेयर (अनुप्रयोग परत)' },
    shortName: 'Application',
    color: '#38BDF8',
    hexColor: 0x38bdf8,
    pdu: 'Data (Message)',
    pduHindi: 'डेटा (संदेश)',
    addressing: 'Domain Names, URIs, Email Addresses',
    devices: ['Web Browser', 'Mail Client', 'Web Server', 'DNS Server', 'Proxy / WAF'],
    protocols: [
      { name: 'HTTP', port: '80', summary: { en: 'Hypertext Transfer Protocol for unencrypted web pages and APIs.', hi: 'वेब पेज और API लोड करने का सामान्य प्रोटोकॉल (बिना एन्क्रिप्शन)।' } },
      { name: 'HTTPS', port: '443', summary: { en: 'HTTP secured over TLS encryption for confidential web traffic.', hi: 'TLS सुरक्षा के साथ सुरक्षित वेब ब्राउज़िंग प्रोटोकॉल।' } },
      { name: 'DNS', port: '53', summary: { en: 'Translates human-readable domain names (example.com) into IP addresses.', hi: 'वेबसाइट के नाम को उसके IP एड्रेस में बदलता है।' } },
      { name: 'SMTP', port: '25 / 587', summary: { en: 'Simple Mail Transfer Protocol for sending outgoing emails.', hi: 'ईमेल भेजने के लिए उपयोग किया जाने वाला प्रोटोकॉल।' } },
      { name: 'POP3', port: '110 / 995', summary: { en: 'Downloads emails from a mail server to a local device.', hi: 'सर्वर से ईमेल को कंप्यूटर पर डाउनलोड करता है।' } },
      { name: 'IMAP', port: '143 / 993', summary: { en: 'Synchronizes emails across multiple devices directly on the server.', hi: 'कई डिवाइस पर ईमेल को सर्वर के साथ सिंक रखता है।' } },
      { name: 'FTP', port: '20 / 21', summary: { en: 'Transfers files between client and server without encryption.', hi: 'कंप्यूटर और सर्वर के बीच फ़ाइलें भेजने का प्रोटोकॉल।' } },
      { name: 'SFTP', port: '22', summary: { en: 'Encrypted file transfer running over Secure Shell (SSH).', hi: 'SSH सुरक्षा के साथ एन्क्रिप्टेड फ़ाइल ट्रांसफ़र।' } },
      { name: 'DHCP', port: '67 / 68', summary: { en: 'Automatically assigns IP addresses, subnet masks, and gateways.', hi: 'डिवाइस को अपने आप IP एड्रेस और नेटवर्क सेटिंग देता है।' } },
      { name: 'SSH', port: '22', summary: { en: 'Encrypted remote command-line login and secure tunneling.', hi: 'दूर के सर्वर को सुरक्षित रूप से नियंत्रित करने का प्रोटोकॉल।' } },
    ],
    coreConcept: {
      en: 'The Application Layer provides network services and interfaces that user applications (browsers, email clients, file tools) call to communicate over a network.',
      hi: 'एप्लिकेशन लेयर वह सबसे ऊपरी परत है जो वेब ब्राउज़र, ईमेल और अन्य सॉफ्टवेयर को नेटवर्क से जुड़ने की सुविधा देती है।',
    },
    simpleExplanation: {
      en: 'Whenever you type a website URL, send an email, or download a file, your app talks to Layer 7. Note that the browser itself is not Layer 7 — rather, protocols like HTTPS and DNS inside it are Layer 7.',
      hi: 'जब आप कोई वेबसाइट खोलते हैं, ईमेल भेजते हैं या फ़ाइल डाउनलोड करते हैं, तो आपका ऐप लेयर 7 के प्रोटोकॉल (जैसे HTTPS, DNS, SMTP) का उपयोग करता है।',
    },
    technicalExplanation: {
      en: 'Layer 7 sits closest to the end user and exposes standardized application protocols (RFC-defined request/response formats, status codes, resource identifiers). It identifies communication partners, determines resource availability, and hands structured payloads down to Layer 6. In real-world TCP/IP stacks, application code interacts directly with OS socket APIs.',
      hi: 'लेयर 7 उपयोगकर्ता के सबसे करीब होती है और मानक अनुरोध/प्रतिक्रिया नियम (जैसे HTTP GET, DNS Query, SMTP RCPT) तय करती है। यह संचार के दूसरे छोर की पहचान करती है और डेटा को निचली परतों को सौंपती है।',
    },
    analogy: {
      title: { en: 'Placing an Order Through a Restaurant Waiter', hi: 'रेस्तरां में वेटर को ऑर्डर देना' },
      description: {
        en: 'You (the user) read the menu and tell the waiter (Layer 7 protocol) what dish you want. You do not walk into the kitchen yourself; the waiter translates your request into a structured kitchen order and brings back the meal.',
        hi: 'आप मेन्यू देखकर वेटर (एप्लिकेशन प्रोटोकॉल) को अपना ऑर्डर बताते हैं। आप खुद रसोई में नहीं जाते; वेटर आपके ऑर्डर को सही तरीके से लिखकर किचन तक पहुंचाता है और खाना वापस लाता है।',
      },
    },
    visualDemoGuide: {
      en: 'Observe the 3D workstation browser querying the DNS resolver for an IP address, then sending an HTTP/HTTPS request to the web server and receiving the rendered page payload.',
      hi: '3D मॉडल में देखें कि कैसे कंप्यूटर पहले DNS सर्वर से वेबसाइट का IP पूछता है और फिर वेब सर्वर से पेज का डेटा प्राप्त करता है।',
    },
    practicalExample: {
      title: { en: 'Opening https://osi-lab.edu in a Browser', hi: 'ब्राउज़र में https://osi-lab.edu खोलना' },
      steps: [
        { en: 'DNS Resolver (UDP/53) maps osi-lab.edu → 93.184.216.34.', hi: 'DNS सर्वर वेबसाइट के नाम को 93.184.216.34 IP में बदलता है।' },
        { en: 'Browser sends an HTTP/2 GET /index.html request over TLS (TCP/443).', hi: 'ब्राउज़र सुरक्षित HTTPS (पोर्ट 443) से वेब पेज की मांग भेजता है।' },
        { en: 'Web server replies with 200 OK and the HTML document.', hi: 'वेब सर्वर 200 OK के साथ वेबसाइट का HTML कोड वापस भेजता है।' },
      ],
    },
    headerFields: ['Method / Opcode (GET, DNS Query)', 'URI / Resource Path', 'Protocol Version (HTTP/1.1)', 'Host & Content-Type Headers'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'Define the Application Layer of the OSI model.', hi: 'OSI मॉडल की एप्लिकेशन लेयर को परिभाषित करें।' },
        answer: { en: 'Layer 7 is the topmost layer of the OSI model that supplies standardized network services (web, email, directory, file transfer) directly to end-user software applications.', hi: 'लेयर 7 OSI मॉडल की सबसे ऊपरी परत है जो उपयोगकर्ता के सॉफ्टवेयर को वेब, ईमेल, DNS और फ़ाइल ट्रांसफ़र जैसी नेटवर्क सेवाएं प्रदान करती है।' },
      },
      {
        type: 'short',
        question: { en: 'What is the key difference between POP3 and IMAP?', hi: 'POP3 और IMAP में मुख्य अंतर क्या है?' },
        answer: { en: 'POP3 downloads mail to one local client (often deleting it from the server), whereas IMAP keeps mail synchronized on the server so multiple devices view the same folders and read states.', hi: 'POP3 ईमेल को एक कंप्यूटर पर डाउनलोड कर लेता है, जबकि IMAP ईमेल को सर्वर पर सिंक रखता है ताकि मोबाइल और लैपटॉप दोनों पर एक जैसा इनबॉक्स दिखे।' },
      },
      {
        type: 'viva',
        question: { en: 'Is Google Chrome itself part of the OSI Application Layer?', hi: 'क्या Google Chrome खुद OSI एप्लिकेशन लेयर का हिस्सा है?' },
        answer: { en: 'No. Chrome is a user application that sits above Layer 7. The protocols it invokes (HTTP, HTTPS, DNS) constitute the Application Layer.', hi: 'नहीं। Chrome एक सॉफ्टवेयर है जो लेयर 7 के ऊपर चलता है। इसके द्वारा उपयोग किए जाने वाले प्रोटोकॉल (HTTP, HTTPS, DNS) एप्लिकेशन लेयर होते हैं।' },
      },
      {
        type: 'interview',
        question: { en: 'Explain what happens at Layer 7 when a user types a URL and presses Enter.', hi: 'जब कोई यूज़र ब्राउज़र में URL डालकर Enter दबाता है तो लेयर 7 पर क्या होता है?' },
        answer: { en: 'First, a DNS lookup resolves the hostname to an IPv4/IPv6 address (checking browser/OS caches first). Once a connection is established, the browser issues an HTTP/HTTPS GET request containing Host, User-Agent, and Accept headers, and parses the server response status code and payload.', hi: 'सबसे पहले DNS लुकअप डोमेन नाम को IP एड्रेस में बदलता है। फिर कनेक्शन बनने के बाद ब्राउज़र HTTP/HTTPS GET अनुरोध भेजता है और सर्वर से मिले स्टेटस कोड व डेटा को दिखाता है।' },
      },
    ],
  },
  {
    id: 6,
    key: 'presentation',
    name: { en: 'Presentation Layer', hi: 'प्रेजेंटेशन लेयर (प्रस्तुति परत)' },
    shortName: 'Presentation',
    color: '#818CF8',
    hexColor: 0x818cf8,
    pdu: 'Formatted / Encrypted Data',
    pduHindi: 'फ़ॉर्मेट और एन्क्रिप्टेड डेटा',
    addressing: 'Syntax Formats, MIME Types, Character Sets',
    devices: ['TLS Gateway', 'Media Transcoder', 'Application Encryption Library'],
    protocols: [
      { name: 'TLS / SSL', summary: { en: 'Cryptographic handshake and symmetric encryption protecting data in transit (conceptually spans L6/L5/L7 in practice).', hi: 'डेटा को सुरक्षित कोड में बदलने (एन्क्रिप्शन) की प्रणाली।' } },
      { name: 'UTF-8 / ASCII', summary: { en: 'Character encoding standards mapping text characters to numeric byte sequences.', hi: 'अक्षरों और हिंदी/अंग्रेज़ी टेक्स्ट को बाइट्स में बदलने के मानक।' } },
      { name: 'JPEG / PNG', summary: { en: 'Lossy and lossless image formatting and compression standards.', hi: 'इमेज को संपीड़ित (कंप्रेस) और प्रदर्शित करने के फ़ॉर्मेट।' } },
      { name: 'GZIP / Brotli', summary: { en: 'Lossless compression reducing payload size before transmission.', hi: 'डेटा का आकार छोटा करने की तकनीक ताकि ट्रांसफर तेज़ हो।' } },
      { name: 'JSON / XML / Protobuf', summary: { en: 'Structured serialization turning in-memory objects into transmittable byte streams.', hi: 'डेटा स्ट्रक्चर को नेटवर्क पर भेजने योग्य फ़ॉर्मेट में बदलना।' } },
    ],
    coreConcept: {
      en: 'The Presentation Layer acts as the network translator — responsible for data formatting, character encoding, serialization, compression, and encryption/decryption.',
      hi: 'प्रेजेंटेशन लेयर नेटवर्क के अनुवादक की तरह काम करती है — यह डेटा फ़ॉर्मेटिंग, एन्कोडिंग, कंप्रेशन और एन्क्रिप्शन संभालती है।',
    },
    simpleExplanation: {
      en: 'Different computers may store text, images, or numbers differently. Layer 6 converts data into a common format, shrinks large files so they travel faster, and scrambles private secrets with encryption.',
      hi: 'अलग-अलग कंप्यूटर डेटा को अलग तरीके से समझ सकते हैं। लेयर 6 डेटा को साझा रूप में बदलती है, फ़ाइल को छोटा (कंप्रेस) करती है और पासवर्ड जैसी जानकारी को एन्क्रिप्ट करके सुरक्षित बनाती है।',
    },
    technicalExplanation: {
      en: 'Layer 6 separates abstract data structures from wire-level syntax (ASN.1, UTF-8, Big-Endian network byte order). Its three pillars are Translation (character sets & serialization), Compression (reducing entropy/bits on the wire), and Cryptographic Confidentiality (conceptual placement of TLS/SSL cipher suites, though modern TLS sits between TCP and HTTP in the TCP/IP stack).',
      hi: 'लेयर 6 के तीन मुख्य कार्य हैं: अनुवाद (UTF-8, ASCII, JSON सीरियलाइज़ेशन), कंप्रेशन (GZIP/JPEG द्वारा बैंडविड्थ बचाना), और एन्क्रिप्शन/डिक्रिप्शन (TLS द्वारा गोपनीयता सुनिश्चित करना)।',
    },
    analogy: {
      title: { en: 'A Diplomatic Translator & Cipher Clerk', hi: 'एक भाषा अनुवादक और गुप्त कोड विशेषज्ञ' },
      description: {
        en: 'Imagine a Japanese executive speaking to an Indian partner via a translator who translates the speech, summarizes repetitive notes (compression), and seals confidential figures in a locked envelope (encryption).',
        hi: 'जैसे एक अनुवादक दो अलग भाषा बोलने वाले लोगों के बीच संदेश को बदलता है, लंबे नोट्स को संक्षिप्त करता है और गोपनीय कागज़ को ताले वाले लिफ़ाफ़े में बंद करता है।',
      },
    },
    visualDemoGuide: {
      en: 'Watch raw text enter the 3D Presentation pipeline: first encoded into UTF-8 bytes, compressed into a denser block, wrapped in a cryptographic TLS shield, and cleanly decrypted at the destination.',
      hi: '3D पाइपलाइन में देखें कि कैसे साधारण टेक्स्ट पहले एन्कोड होता है, फिर कंप्रेस होकर छोटा बनता है, एन्क्रिप्शन शील्ड से ढकता है और दूसरे छोर पर वापस डिक्रिप्ट होता है।',
    },
    practicalExample: {
      title: { en: 'Encrypting & Compressing an HTTPS JSON Response', hi: 'HTTPS JSON डेटा को कंप्रेस और एन्क्रिप्ट करना' },
      steps: [
        { en: 'Server serializes database records into UTF-8 JSON text.', hi: 'सर्वर डेटा को UTF-8 JSON टेक्स्ट में बदलता है।' },
        { en: 'GZIP compresses the JSON from 24 KB down to 4.2 KB (82% smaller).', hi: 'GZIP कंप्रेशन डेटा को 24 KB से घटाकर 4.2 KB कर देता है।' },
        { en: 'TLS AES-GCM encrypts the compressed payload into unreadable ciphertext.', hi: 'TLS एन्क्रिप्शन उस डेटा को सुरक्षित कोड में बदल देता है।' },
      ],
    },
    headerFields: ['Encoding Scheme (UTF-8)', 'Compression Algorithm (gzip/br)', 'Cipher Suite (TLS_AES_256_GCM)', 'Serialization Format (JSON/ASN.1)'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'What are the three core functions of the Presentation Layer?', hi: 'प्रेजेंटेशन लेयर के तीन मुख्य कार्य क्या हैं?' },
        answer: { en: '1) Data translation & character encoding (ASCII/UTF-8), 2) Data compression (lossless/lossy), and 3) Encryption and decryption.', hi: '1) डेटा अनुवाद और एन्कोडिंग (ASCII/UTF-8), 2) डेटा कंप्रेशन, और 3) एन्क्रिप्शन व डिक्रिप्शन।' },
      },
      {
        type: 'short',
        question: { en: 'Why does UTF-8 matter for bilingual Hindi and English websites?', hi: 'हिंदी और अंग्रेज़ी वेबसाइट के लिए UTF-8 क्यों ज़रूरी है?' },
        answer: { en: 'Standard 7-bit ASCII only represents 128 English characters and symbols. UTF-8 is backward-compatible with ASCII while encoding Devanagari and all Unicode scripts globally.', hi: 'ASCII केवल 128 अंग्रेज़ी अक्षरों को सपोर्ट करता है, जबकि UTF-8 अंग्रेज़ी के साथ-साथ हिंदी (देवनागरी) और दुनिया की सभी भाषाओं को सही ढंग से दिखाता है।' },
      },
      {
        type: 'viva',
        question: { en: 'Should data be compressed before or after encryption?', hi: 'डेटा को एन्क्रिप्शन से पहले कंप्रेस करना चाहिए या बाद में?' },
        answer: { en: 'Before encryption (when safe from oracle attacks like CRIME). Encrypted ciphertext looks like high-entropy random noise and cannot be compressed effectively.', hi: 'एन्क्रिप्शन से पहले, क्योंकि एन्क्रिप्टेड डेटा रैंडम लगता है और उसे कंप्रेस करना लगभग असंभव होता है।' },
      },
    ],
  },
  {
    id: 5,
    key: 'session',
    name: { en: 'Session Layer', hi: 'सेशन लेयर (सत्र परत)' },
    shortName: 'Session',
    color: '#A78BFA',
    hexColor: 0xa78bfa,
    pdu: 'Session Data',
    pduHindi: 'सेशन डेटा',
    addressing: 'Session IDs, Synchronization Tokens',
    devices: ['Session Border Controller', 'RPC / API Gateway', 'Auth Session Manager'],
    protocols: [
      { name: 'RPC', summary: { en: 'Remote Procedure Call managing request/response sessions across distributed systems.', hi: 'दूसरे कंप्यूटर के प्रोग्राम फंक्शन को नेटवर्क पर कॉल करने का सेशन मैनेजमेंट।' } },
      { name: 'NetBIOS', summary: { en: 'Legacy Windows LAN session establishment and name services.', hi: 'लोकल नेटवर्क में सेशन बनाने का पारंपरिक प्रोटोकॉल।' } },
      { name: 'SIP', summary: { en: 'Session Initiation Protocol setting up, modifying, and terminating VoIP/video calls.', hi: 'वॉयस और वीडियो कॉल शुरू, नियंत्रित और समाप्त करने का प्रोटोकॉल।' } },
      { name: 'PPTP / L2TP', summary: { en: 'Tunneling protocols establishing and maintaining VPN sessions.', hi: 'VPN सेशन स्थापित करने वाले प्रोटोकॉल।' } },
      { name: 'SOCKS', summary: { en: 'Session-layer proxy relaying TCP/UDP connections through firewalls.', hi: 'फ़ायरवॉल के पार सेशन को रिले करने वाला प्रॉक्सी प्रोटोकॉल।' } },
    ],
    coreConcept: {
      en: 'The Session Layer establishes, maintains, synchronizes, and cleanly terminates communication sessions between two applications.',
      hi: 'सेशन लेयर दो कंप्यूटर या ऐप्स के बीच बातचीत (सेशन) को शुरू, नियंत्रित, सिंक्रोनाइज़ और समाप्त करती है।',
    },
    simpleExplanation: {
      en: 'Before two systems exchange data, they need to open a session, decide whose turn it is to speak, place bookmarks (checkpoints) in large transfers, and politely close the session when finished.',
      hi: 'डेटा भेजने से पहले दो सिस्टम एक सेशन खोलते हैं, तय करते हैं कि कौन कब बोलेगा, बड़ी फ़ाइल में चेकपॉइंट लगाते हैं और काम पूरा होने पर सेशन बंद करते हैं।',
    },
    technicalExplanation: {
      en: 'Layer 5 implements Session Lifecycle Management (open, keep-alive, close), Dialog Control (Simplex, Half-Duplex with turn tokens, Full-Duplex simultaneous streams), and Synchronization via Checkpoints (sync points). If a 500 MB upload drops at 400 MB, checkpoints allow resuming from the last confirmed marker rather than restarting from byte 0.',
      hi: 'लेयर 5 तीन प्रमुख तंत्र प्रदान करती है: सेशन प्रबंधन (स्थापना, रखरखाव, समाप्ति), डायलॉग कंट्रोल (सिम्प्लेक्स, हाफ़-डुप्लेक्स, फ़ुल-डुप्लेक्स), और चेकपॉइंट सिंक्रोनाइज़ेशन जिससे नेटवर्क टूटने पर डेटा वहीं से दोबारा शुरू हो सके।',
    },
    analogy: {
      title: { en: 'A Telephone Conversation', hi: 'टेलीफ़ोन पर बातचीत' },
      description: {
        en: 'You dial and say "Hello" (establish session), take turns talking or put the call on hold (dialog control), say "Let us recap up to point 3" (checkpoint), and say "Goodbye" before hanging up (termination).',
        hi: 'कॉल मिलाकर "हैलो" कहना (सेशन शुरू), बारी-बारी से बात करना या कॉल होल्ड पर रखना (डायलॉग कंट्रोल), महत्वपूर्ण बात दोहराना (चेकपॉइंट), और "बाय" कहकर फोन काटना (सेशन समाप्ति)।',
      },
    },
    visualDemoGuide: {
      en: 'Control the 3D dual-host session tunnel: initiate the session handshake, watch full-duplex dialog streams pass through luminous checkpoint rings, pause the session, and tear it down.',
      hi: '3D टनल में दो कंप्यूटरों के बीच सेशन शुरू करें, चेकपॉइंट रिंग्स से गुजरते डेटा को देखें, सेशन को होल्ड करें और समाप्त करें।',
    },
    practicalExample: {
      title: { en: 'Resumable Cloud File Upload with Checkpoints', hi: 'चेकपॉइंट के साथ बड़ी फ़ाइल अपलोड करना' },
      steps: [
        { en: 'Client authenticates and opens Session ID #SES-8941 with the server.', hi: 'क्लाइंट सर्वर के साथ Session ID #SES-8941 खोलता है।' },
        { en: 'Every 50 MB uploaded, a synchronization checkpoint is acknowledged.', hi: 'हर 50 MB पर एक सिंक्रोनाइज़ेशन चेकपॉइंट सुरक्षित किया जाता है।' },
        { en: 'After a brief Wi-Fi drop at 120 MB, transfer resumes cleanly from Checkpoint 2 (100 MB).', hi: '120 MB पर नेटवर्क टूटने के बाद अपलोड शून्य से नहीं, बल्कि चेकपॉइंट 2 (100 MB) से आगे बढ़ता है।' },
      ],
    },
    headerFields: ['Session ID', 'Dialog Mode (Full / Half Duplex)', 'Sync Checkpoint Marker', 'Session State (OPEN / HOLD / CLOSE)'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'What is a Checkpoint in the Session Layer?', hi: 'सेशन लेयर में चेकपॉइंट क्या होता है?' },
        answer: { en: 'A synchronization marker inserted into a data stream so that if a failure occurs during a long transfer, communication can recover from the last verified checkpoint instead of restarting completely.', hi: 'डेटा स्ट्रीम में लगाया गया एक निशान, ताकि कनेक्शन टूटने पर डेटा ट्रांसफ़र शुरुआत से नहीं बल्कि आखिरी सुरक्षित चेकपॉइंट से आगे बढ़ सके।' },
      },
      {
        type: 'short',
        question: { en: 'Explain Dialog Control modes handled conceptually at Layer 5.', hi: 'लेयर 5 के डायलॉग कंट्रोल के प्रकार बताएं।' },
        answer: { en: 'Simplex (one-way only), Half-Duplex (two-way, one side transmits at a time like walkie-talkies), and Full-Duplex (both sides transmit simultaneously).', hi: 'सिम्प्लेक्स (एकतरफ़ा), हाफ़-डुप्लेक्स (दोतरफ़ा लेकिन एक समय में एक ही तरफ से), और फ़ुल-डुप्लेक्स (दोनों तरफ से एक साथ संचार)।' },
      },
      {
        type: 'interview',
        question: { en: 'How does the TCP/IP model handle OSI Layer 5 responsibilities?', hi: 'TCP/IP मॉडल में OSI लेयर 5 का काम कहाँ होता है?' },
        answer: { en: 'TCP/IP does not have a standalone Session Layer. Session state (cookies, JWT tokens, TLS session resumption, SIP dialogs, HTTP keep-alive) is implemented inside the Application Layer and partially supported by TCP connections.', hi: 'TCP/IP में अलग सेशन लेयर नहीं होती। इसका काम एप्लिकेशन लेयर (जैसे कुकीज़, टोकन, SIP) और कुछ हद तक TCP द्वारा किया जाता है।' },
      },
    ],
  },
  {
    id: 4,
    key: 'transport',
    name: { en: 'Transport Layer', hi: 'ट्रांसपोर्ट लेयर (परिवहन परत)' },
    shortName: 'Transport',
    color: '#34D399',
    hexColor: 0x34d399,
    pdu: 'Segment (TCP) / Datagram (UDP)',
    pduHindi: 'सेगमेंट (TCP) / डेटाग्राम (UDP)',
    addressing: '16-bit Port Numbers (0–65535)',
    devices: ['Host OS Kernel Stack', 'Stateful Firewall', 'Layer-4 Load Balancer'],
    protocols: [
      { name: 'TCP', summary: { en: 'Connection-oriented, reliable delivery with 3-way handshake, ACKs, ordering, flow control, and retransmission.', hi: 'विश्वसनीय प्रोटोकॉल जो हर सेगमेंट की पुष्टि (ACK) और खोए डेटा को दोबारा भेजना सुनिश्चित करता है।' } },
      { name: 'UDP', summary: { en: 'Connectionless, ultra-low-latency best-effort delivery for live video, gaming, VoIP, and DNS.', hi: 'तेज़, बिना कनेक्शन वाला प्रोटोकॉल — लाइव स्ट्रीमिंग, गेमिंग और DNS के लिए आदर्श।' } },
      { name: 'QUIC', summary: { en: 'Modern multiplexed encrypted transport running over UDP (powers HTTP/3).', hi: 'UDP पर आधारित आधुनिक और तेज़ एन्क्रिप्टेड ट्रांसपोर्ट (HTTP/3 में प्रयुक्त)।' } },
      { name: 'SCTP', summary: { en: 'Message-oriented reliable transport used in telecom signaling.', hi: 'टेलीकॉम नेटवर्क में उपयोग होने वाला संदेश-आधारित ट्रांसपोर्ट प्रोटोकॉल।' } },
    ],
    coreConcept: {
      en: 'The Transport Layer provides end-to-end delivery between specific software processes using port numbers, segmentation, flow control, and error recovery.',
      hi: 'ट्रांसपोर्ट लेयर पोर्ट नंबर, सेगमेंटेशन, फ़्लो कंट्रोल और त्रुटि सुधार के ज़रिए सही ऐप तक पूरा डेटा पहुंचाती है।',
    },
    simpleExplanation: {
      en: 'Large files cannot cross a network in one giant lump. Layer 4 cuts messages into numbered pieces (segments), labels them with port numbers so they reach the right app, and in TCP resends any piece that gets lost.',
      hi: 'बड़े संदेश एक साथ नहीं भेजे जा सकते। लेयर 4 उन्हें छोटे नंबर वाले टुकड़ों (सेगमेंट) में काटती है, सही ऐप के लिए पोर्ट नंबर लिखती है और TCP में खोए टुकड़ों को दोबारा भेजती है।',
    },
    technicalExplanation: {
      en: 'Layer 4 bridges upper host-application logic with lower network delivery. It performs Multiplexing/Demultiplexing via 16-bit source/destination ports (e.g., 443 for HTTPS, 53 for DNS), Segmentation to respect MSS/MTU limits, Reassembly using Sequence Numbers, Sliding-Window Flow Control (preventing receiver buffer overflow), Congestion Control (AIMD/CUBIC), and ARQ Error Recovery.',
      hi: 'लेयर 4 पोर्ट नंबर (0–65535) के माध्यम से मल्टीप्लेक्सिंग करती है, बड़े डेटा को MSS के अनुसार सेगमेंट में बांटती है, सीक्वेंस नंबर से उन्हें पुनः जोड़ती है, और TCP में स्लाइडिंग विंडो फ़्लो कंट्रोल व रीट्रांसमिशन द्वारा शत-प्रतिशत विश्वसनीयता देती है।',
    },
    analogy: {
      title: { en: 'Registered Courier (TCP) vs Live Radio Broadcast (UDP)', hi: 'रजिस्टर्ड कूरियर (TCP) बनाम लाइव घोषणा (UDP)' },
      description: {
        en: 'TCP is like sending numbered boxes by registered courier: every box gets a signed receipt (ACK), and a missing box is resent. UDP is like a live stadium announcement: fast and immediate, without pausing to repeat missed words.',
        hi: 'TCP रजिस्टर्ड कूरियर की तरह है जिसमें हर पार्सल की रसीद (ACK) मिलती है और गुम होने पर दोबारा भेजा जाता है। UDP लाइव अनाउंसमेंट की तरह है जहाँ तुरंत पहुंचना ज़्यादा ज़रूरी है।',
      },
    },
    visualDemoGuide: {
      en: 'Watch a large message split into numbered 3D segments entering port channels. Toggle between TCP (with ACK return pulses and packet-loss retransmission) and UDP (rapid fire without waiting).',
      hi: '3D में देखें कि कैसे बड़ा डेटा नंबर वाले सेगमेंट में टूटता है। TCP (ACK और रीट्रांसमिशन के साथ) और UDP (बिना रुके तेज़ ट्रांसमिशन) की तुलना करें।',
    },
    practicalExample: {
      title: { en: 'TCP 3-Way Handshake & Packet Loss Recovery', hi: 'TCP 3-वे हैंडशेक और खोए सेगमेंट का पुनः प्रेषण' },
      steps: [
        { en: 'Client sends SYN (Seq=100) → Server replies SYN-ACK (Ack=101) → Client sends ACK.', hi: 'क्लाइंट SYN भेजता है → सर्वर SYN-ACK देता है → क्लाइंट ACK से कनेक्शन पक्का करता है।' },
        { en: 'Message splits into Seg #1, #2, #3 addressed to Destination Port 443.', hi: 'संदेश सेगमेंट #1, #2, #3 में बंटकर पोर्ट 443 पर भेजा जाता है।' },
        { en: 'Seg #2 drops mid-flight; sender timer expires and TCP automatically retransmits Seg #2.', hi: 'सेगमेंट #2 रास्ते में खो जाता है; टाइमर पूरा होते ही TCP उसे दोबारा भेज देता है।' },
      ],
    },
    headerFields: ['Source Port (16-bit)', 'Destination Port (16-bit)', 'Sequence & Ack Numbers (32-bit)', 'Flags (SYN/ACK/FIN/RST) & Window Size'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'What is Multiplexing at the Transport Layer?', hi: 'ट्रांसपोर्ट लेयर पर मल्टीप्लेक्सिंग क्या है?' },
        answer: { en: 'Allowing multiple applications (e.g., browser, video call, email) to share one network interface simultaneously by distinguishing each data stream with unique port numbers.', hi: 'एक ही नेटवर्क कनेक्शन पर अलग-अलग पोर्ट नंबरों की मदद से एक साथ कई ऐप्स (ब्राउज़र, ईमेल, कॉल) का डेटा भेजना।' },
      },
      {
        type: 'long',
        question: { en: 'Compare TCP and UDP across reliability, overhead, ordering, and use cases.', hi: 'विश्वसनीयता, गति, क्रम और उपयोग के आधार पर TCP और UDP की तुलना करें।' },
        answer: { en: 'TCP is connection-oriented (3-way handshake), guarantees ordered, error-free delivery via ACKs and retransmission, has a 20-byte minimum header, and powers HTTP/HTTPS, SSH, and Email. UDP is connectionless, sends datagrams with an 8-byte header without ACKs or ordering guarantees, minimizes latency, and powers DNS, VoIP, live video, and multiplayer games.', hi: 'TCP कनेक्शन-आधारित है, 3-वे हैंडशेक, ACK और रीट्रांसमिशन से डेटा के सही क्रम और सुरक्षा की गारंटी देता है (हेडर 20 बाइट; उपयोग: HTTPS, ईमेल, फ़ाइल ट्रांसफ़र)। UDP बिना कनेक्शन का, हल्का (8 बाइट हेडर) और बेहद तेज़ है, जिसमें रीट्रांसमिशन नहीं होता (उपयोग: लाइव वीडियो, VoIP, गेमिंग, DNS)।' },
      },
      {
        type: 'viva',
        question: { en: 'What is the difference between Flow Control and Congestion Control?', hi: 'फ़्लो कंट्रोल और कंजेशन कंट्रोल में क्या अंतर है?' },
        answer: { en: 'Flow Control protects the receiver from being overwhelmed (using Receiver Window rwnd). Congestion Control protects the intermediate network routers from overload (using Congestion Window cwnd).', hi: 'फ़्लो कंट्रोल रिसीवर के बफ़र को ओवरफ़्लो होने से बचाता है, जबकि कंजेशन कंट्रोल पूरे नेटवर्क और राउटर को ट्रैफ़िक जाम से बचाता है।' },
      },
    ],
  },
  {
    id: 3,
    key: 'network',
    name: { en: 'Network Layer', hi: 'नेटवर्क लेयर (संजाल परत)' },
    shortName: 'Network',
    color: '#F59E0B',
    hexColor: 0xf59e0b,
    pdu: 'Packet (Datagram)',
    pduHindi: 'पैकेट',
    addressing: 'Logical IP Addresses (IPv4 32-bit / IPv6 128-bit)',
    devices: ['Router', 'Layer-3 Managed Switch', 'Firewall'],
    protocols: [
      { name: 'IPv4', summary: { en: '32-bit logical addressing (e.g., 192.168.1.10) with subnet masks and TTL.', hi: '32-बिट लॉजिकल IP एड्रेस (जैसे 192.168.1.10) और सबनेट मास्क।' } },
      { name: 'IPv6', summary: { en: '128-bit next-generation IP addressing (e.g., 2001:db8::1) solving IPv4 exhaustion.', hi: '128-बिट आधुनिक IP एड्रेसिंग जो अरबों डिवाइस को एड्रेस देती है।' } },
      { name: 'ICMP', summary: { en: 'Network diagnostics and error reporting powering ping and traceroute.', hi: 'नेटवर्क जाँच और त्रुटि सूचना (ping और traceroute) का प्रोटोकॉल।' } },
      { name: 'OSPF / BGP', summary: { en: 'Dynamic routing protocols that calculate best paths inside and between autonomous networks.', hi: 'राउटर के बीच सबसे छोटा और बेहतर रास्ता चुनने वाले राउटिंग प्रोटोकॉल।' } },
      { name: 'IPsec', summary: { en: 'Network-layer authentication and encryption for site-to-site VPNs.', hi: 'नेटवर्क लेयर पर पैकेट की सुरक्षा और VPN एन्क्रिप्शन।' } },
    ],
    coreConcept: {
      en: 'The Network Layer provides logical IP addressing and path selection (routing) to move packets across multiple interconnected networks.',
      hi: 'नेटवर्क लेयर लॉजिकल IP एड्रेस देती है और राउटर की मदद से अलग-अलग नेटवर्कों के बीच पैकेट का सही रास्ता चुनती है।',
    },
    simpleExplanation: {
      en: 'Every device on the Internet needs a logical IP address. Routers read the destination IP on each packet, consult their routing table like a map, and forward the packet hop by hop toward its destination network.',
      hi: 'इंटरनेट पर हर डिवाइस का एक IP एड्रेस होता है। राउटर पैकेट पर लिखा मंज़िल का IP पढ़कर अपनी राउटिंग टेबल से सबसे अच्छा रास्ता चुनता है और पैकेट को आगे भेजता है।',
    },
    technicalExplanation: {
      en: 'Layer 3 decouples global reachability from local physical hardware. Using IPv4/IPv6 addresses and subnet masks (CIDR), routers determine whether a destination lies on the local subnet or must be forwarded to a next-hop gateway via longest-prefix match in the routing table. Each router decrements the Time-To-Live (TTL / Hop Limit) field by 1; if TTL hits 0, the packet is dropped and an ICMP Time Exceeded message prevents infinite routing loops.',
      hi: 'लेयर 3 IPv4/IPv6 और सबनेट मास्क (CIDR) की मदद से नेटवर्क और होस्ट हिस्से की पहचान करती है। प्रत्येक राउटर राउटिंग टेबल देखकर पैकेट को अगले हॉप पर भेजता है और TTL मान को 1 कम करता है ताकि पैकेट अनंत लूप में न फंसे।',
    },
    analogy: {
      title: { en: 'Postal Home Addresses & GPS Highway Routing', hi: 'घर का पता और GPS नेविगेशन' },
      description: {
        en: 'Your IP address is like your city, postal code, and house address. Routers act like highway junctions with GPS navigation signs directing each delivery van along the fastest uncongested route between cities.',
        hi: 'IP एड्रेस आपके शहर, पिनकोड और घर के पते जैसा है, और राउटर हाइवे के चौराहों व GPS की तरह पैकेट को एक शहर से दूसरे शहर तक सही रास्ते से पहुंचाते हैं।',
      },
    },
    visualDemoGuide: {
      en: 'Watch an IP packet travel across interconnected 3D city routers. Switch routing paths or watch the TTL counter decrement at every router hop!',
      hi: '3D राउटर नेटवर्क में पैकेट को अलग-अलग शहरों से गुजरते देखें। वैकल्पिक रास्ता चुनें और हर राउटर पर TTL कम होते हुए देखें।',
    },
    practicalExample: {
      title: { en: 'Ping & TTL Expiration Across 3 Routers', hi: '3 राउटर के पार Ping और TTL समाप्ति' },
      steps: [
        { en: 'PC (192.168.1.10/24) pings Server (10.20.5.50/24) — different subnet, so packet goes to Default Gateway.', hi: 'PC (192.168.1.10) अलग सबनेट के सर्वर (10.20.5.50) को ping करता है, इसलिए पैकेट डिफ़ॉल्ट गेटवे पर जाता है।' },
        { en: 'Router R1 decrements TTL (64 → 63) and forwards to R2 based on its routing table.', hi: 'राउटर R1 TTL घटाकर (64 → 63) पैकेट को राउटर R2 की ओर भेजता है।' },
        { en: 'If TTL starts at 1, R1 drops the packet and returns ICMP Type 11 (Time Exceeded).', hi: 'यदि TTL 1 हो, तो R1 पैकेट रोक देता है और ICMP Time Exceeded संदेश भेजता है।' },
      ],
    },
    headerFields: ['Version (IPv4/v6) & Header Length', 'Total Length & Protocol (TCP=6/UDP=17)', 'Time To Live (TTL) & Checksum', 'Source IP & Destination IP (32-bit each)'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'What is the purpose of the TTL (Time To Live) field in an IPv4 packet?', hi: 'IPv4 पैकेट में TTL (Time To Live) का क्या कार्य है?' },
        answer: { en: 'TTL is an 8-bit hop counter decremented by 1 at every router. If it reaches 0, the router discards the packet and sends an ICMP Time Exceeded error, preventing packets from looping endlessly.', hi: 'TTL एक हॉप काउंटर है जिसे हर राउटर 1 कम करता है। 0 होने पर पैकेट नष्ट कर दिया जाता है ताकि नेटवर्क में अनंत लूप न बने।' },
      },
      {
        type: 'short',
        question: { en: 'How does a router know if two IP addresses are in the same subnet?', hi: 'कंप्यूटर या राउटर कैसे जानता है कि दो IP एक ही सबनेट में हैं?' },
        answer: { en: 'It performs a bitwise AND operation between each IP address and the Subnet Mask. If both resulting Network IDs match, they belong to the same local subnet.', hi: 'वह दोनों IP एड्रेस का सबनेट मास्क के साथ बिटवाइज़ AND निकालता है। यदि नेटवर्क ID समान हो, तो वे एक ही लोकल सबनेट में होते हैं।' },
      },
      {
        type: 'interview',
        question: { en: 'How does traceroute utilize Layer 3 ICMP and TTL?', hi: 'traceroute कमांड लेयर 3 के ICMP और TTL का उपयोग कैसे करता है?' },
        answer: { en: 'Traceroute sends probes starting with TTL=1, then TTL=2, TTL=3, etc. Each successive router decrements TTL to 0 and returns an ICMP Time Exceeded message revealing its own IP address and round-trip latency.', hi: 'Traceroute पहले TTL=1, फिर 2, फिर 3 के साथ पैकेट भेजता है। हर राउटर TTL 0 होने पर ICMP संदेश लौटाता है जिससे रास्ते के हर राउटर का IP पता चल जाता है।' },
      },
    ],
  },
  {
    id: 2,
    key: 'datalink',
    name: { en: 'Data Link Layer', hi: 'डेटा लिंक लेयर (डेटा कड़ी परत)' },
    shortName: 'Data Link',
    color: '#FB7185',
    hexColor: 0xfb7185,
    pdu: 'Frame',
    pduHindi: 'फ़्रेम',
    addressing: '48-bit Physical MAC Addresses (e.g., 00:1A:2B:3C:4D:5E)',
    devices: ['Network Switch', 'Network Interface Card (NIC)', 'Bridge', 'Wireless Access Point'],
    protocols: [
      { name: 'Ethernet (IEEE 802.3)', summary: { en: 'Wired LAN framing standard with 48-bit MAC addresses and CRC-32 FCS.', hi: 'वायर्ड लोकल नेटवर्क (LAN) फ़्रेमिंग मानक।' } },
      { name: 'Wi-Fi (IEEE 802.11)', summary: { en: 'Wireless LAN framing with CSMA/CA collision avoidance and SSIDs.', hi: 'वायरलेस लोकल नेटवर्क (Wi-Fi) का डेटा लिंक मानक।' } },
      { name: 'ARP', summary: { en: 'Resolves a local IPv4 address into its hardware MAC address (operates at the L2/L3 boundary).', hi: 'लोकल IP एड्रेस से डिवाइस का MAC एड्रेस खोजने वाला प्रोटोकॉल (L2/L3 सेतु)।' } },
      { name: 'VLAN (IEEE 802.1Q)', summary: { en: 'Logically segments one physical switch into multiple isolated broadcast domains.', hi: 'एक फिजिकल स्विच के अंदर अलग-अलग वर्चुअल LAN बनाने की तकनीक।' } },
      { name: 'CRC / FCS', summary: { en: 'Cyclic Redundancy Check trailer detecting bit corruption during local link transit.', hi: 'फ़्रेम के अंत में त्रुटि जाँच कोड जो खराब डेटा को पकड़ता है।' } },
    ],
    coreConcept: {
      en: 'The Data Link Layer frames packets for reliable node-to-node transfer across a local network link using MAC addresses, switches, VLANs, and CRC error detection.',
      hi: 'डेटा लिंक लेयर लोकल नेटवर्क में सीधे जुड़े डिवाइस के बीच MAC एड्रेस, स्विच और CRC त्रुटि जाँच की मदद से फ़्रेम पहुंचाती है।',
    },
    simpleExplanation: {
      en: 'Inside your home or office LAN, devices talk through a switch using permanent hardware IDs called MAC addresses. Layer 2 wraps packets into frames and adds a mathematical error-check stamp (CRC) at the end.',
      hi: 'आपके घर या ऑफिस के लोकल नेटवर्क में स्विच हर डिवाइस को उसके स्थायी हार्डवेयर नंबर (MAC एड्रेस) से पहचानता है। लेयर 2 पैकेट को फ़्रेम में लपेटती है और अंत में CRC जाँच कोड जोड़ती है।',
    },
    technicalExplanation: {
      en: 'Layer 2 splits into two sublayers: LLC (Logical Link Control, 802.2, multiplexing network protocols) and MAC (Media Access Control, handling hardware addressing, CSMA/CD or CSMA/CA channel access, and framing). Switches dynamically learn source MAC addresses per port into a CAM table to isolate collision domains and forward unicast frames strictly to the target port while isolating VLAN tags (802.1Q). Every Ethernet frame appends a 32-bit CRC Frame Check Sequence (FCS) trailer.',
      hi: 'लेयर 2 दो उप-परतों (LLC और MAC) में बंटी होती है। नेटवर्क स्विच हर पोर्ट के MAC एड्रेस को CAM टेबल में सीखता है ताकि कोलिज़न डोमेन अलग हो सकें। हर ईथरनेट फ़्रेम के अंत में 32-बिट CRC ट्रेलर होता है जो ट्रांसमिशन में आई खराबी को पकड़ता है।',
    },
    analogy: {
      title: { en: 'Unique Vehicle Chassis / Fingerprint ID Inside a Campus', hi: 'कैंपस के अंदर विशिष्ट पहचान पत्र (ID)' },
      description: {
        en: 'While an IP address changes when you move cities, your MAC address is like a permanent vehicle chassis number. A smart campus gatekeeper (Switch) remembers which parking bay holds each vehicle and delivers packages directly to that bay.',
        hi: 'जैसे शहर बदलने पर पता (IP) बदल सकता है लेकिन आधार/पहचान संख्या (MAC) स्थायी रहती है। स्विच उस स्मार्ट गार्ड की तरह है जो जानता है कि किस पोर्ट पर कौन-सा डिवाइस जुड़ा है।',
      },
    },
    visualDemoGuide: {
      en: 'Explore the 3D managed Ethernet switch with 4 connected hosts: observe unicast MAC forwarding versus broadcast flooding and see how VLAN coloring isolates traffic.',
      hi: '3D नेटवर्क स्विच और उससे जुड़े 4 कंप्यूटरों में MAC एड्रेस फ़ॉरवर्डिंग, ब्रॉडकास्ट और VLAN अलगाव को लाइव देखें।',
    },
    practicalExample: {
      title: { en: 'ARP Resolution & Switch Frame Forwarding', hi: 'ARP द्वारा MAC खोजना और स्विच फ़ॉरवर्डिंग' },
      steps: [
        { en: 'Host A broadcasts ARP "Who has 192.168.1.20?" to FF:FF:FF:FF:FF:FF.', hi: 'होस्ट A ब्रॉडकास्ट पूछता है: "192.168.1.20 किसका MAC एड्रेस है?"' },
        { en: 'Host B replies with its MAC (02:1A:4F:00:00:02); Switch records Port 2 → Host B MAC.', hi: 'होस्ट B अपना MAC बताता है और स्विच उसे अपनी MAC टेबल में पोर्ट 2 पर सेव कर लेता है।' },
        { en: 'Ethernet frame with CRC-32 trailer is unicast directly from Port 1 to Port 2.', hi: 'अब CRC-32 के साथ ईथरनेट फ़्रेम सीधे पोर्ट 1 से पोर्ट 2 पर भेजा जाता है।' },
      ],
    },
    headerFields: ['Preamble & SFD', 'Destination MAC (48-bit)', 'Source MAC (48-bit) & 802.1Q VLAN Tag', 'EtherType (0x0800 IPv4) & FCS CRC-32 Trailer'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'What are the two sublayers of the Data Link Layer?', hi: 'डेटा लिंक लेयर की दो उप-परतें कौन सी हैं?' },
        answer: { en: '1) Logical Link Control (LLC — IEEE 802.2) interfacing with the Network Layer, and 2) Media Access Control (MAC — IEEE 802.3/802.11) managing physical addressing and channel access.', hi: '1) लॉजिकल लिंक कंट्रोल (LLC) और 2) मीडिया एक्सेस कंट्रोल (MAC)।' },
      },
      {
        type: 'short',
        question: { en: 'How does a Layer 2 Switch differ from a Layer 1 Hub?', hi: 'लेयर 2 स्विच और लेयर 1 हब में क्या अंतर है?' },
        answer: { en: 'A Hub blindly repeats electrical signals out every port (single collision domain). A Switch inspects destination MAC addresses in its MAC table and forwards frames only to the target port (separate collision domain per port).', hi: 'हब हर पोर्ट पर सिग्नल फैला देता है जिससे कोलिज़न होता है। स्विच MAC एड्रेस पढ़कर फ़्रेम केवल सही पोर्ट पर भेजता है।' },
      },
      {
        type: 'viva',
        question: { en: 'Why is the Data Link Layer the only OSI layer that adds both a header and a trailer?', hi: 'डेटा लिंक लेयर ही एकमात्र परत क्यों है जो हेडर और ट्रेलर दोनों जोड़ती है?' },
        answer: { en: 'The header carries source/destination MAC addresses so the switch knows where to send the frame, while the trailer (FCS / CRC-32) is computed on-the-fly as the bits leave the NIC to verify frame integrity at the receiver.', hi: 'हेडर में MAC एड्रेस होते हैं, जबकि ट्रेलर (CRC-32) फ़्रेम के अंत में इसलिए जुड़ता है ताकि NIC पूरा फ़्रेम भेजते समय त्रुटि-जाँच कोड की गणना कर सके।' },
      },
    ],
  },
  {
    id: 1,
    key: 'physical',
    name: { en: 'Physical Layer', hi: 'फ़िज़िकल लेयर (भौतिक परत)' },
    shortName: 'Physical',
    color: '#22D3EE',
    hexColor: 0x22d3ee,
    pdu: 'Bits (0s and 1s)',
    pduHindi: 'बिट्स (0 और 1)',
    addressing: 'None (Raw Bitstream & Physical Signaling)',
    devices: ['Ethernet Cat6 Cable', 'Optical Fiber Cable', 'RJ-45 / LC Connectors', 'Hub', 'Repeater', 'Wi-Fi Antenna'],
    protocols: [
      { name: '1000BASE-T (Copper)', summary: { en: 'Gigabit Ethernet electrical voltage signaling across 4 twisted copper pairs (up to 100 m).', hi: 'तांबे की केबल में विद्युत संकेतों द्वारा गीगाबिट डेटा संचरण।' } },
      { name: '10GBASE-SR/LR (Fiber)', summary: { en: 'Laser/LED light pulses travelling by total internal reflection inside glass fiber.', hi: 'कांच के ऑप्टिकल फ़ाइबर में प्रकाश तरंगों द्वारा अति-तेज़ डेटा संचरण।' } },
      { name: 'RF / OFDM (Wi-Fi)', summary: { en: 'Modulated 2.4 / 5 / 6 GHz radio waves carrying bits through the air.', hi: 'हवा में रेडियो तरंगों के माध्यम से वायरलेस बिट ट्रांसमिशन।' } },
      { name: 'NRZ / Manchester', summary: { en: 'Line coding schemes representing binary 0 and 1 as distinct voltage transitions.', hi: 'बाइनरी 0 और 1 को वोल्टेज पैटर्न में बदलने की तकनीक।' } },
    ],
    coreConcept: {
      en: 'The Physical Layer converts binary 0s and 1s into physical signals — electrical pulses in copper, light pulses in optical fiber, or radio waves in wireless airwaves.',
      hi: 'फ़िज़िकल लेयर बाइनरी 0 और 1 को विद्युत पल्स (तांबे की तार), प्रकाश तरंगों (ऑप्टिकल फ़ाइबर) या रेडियो तरंगों (Wi-Fi) में बदलकर भेजती है।',
    },
    simpleExplanation: {
      en: 'This is the actual physical hardware you can touch — cables, plugs, blinking fiber strands, and wireless antennas. It knows nothing about websites or IP addresses; it simply moves raw 0s and 1s across space.',
      hi: 'यह वे असली तार, कनेक्टर, ऑप्टिकल फ़ाइबर और एंटीना हैं जिन्हें आप छू सकते हैं। इसे IP या वेबसाइट की जानकारी नहीं होती — यह केवल 0 और 1 को सिग्नल बनाकर पहुंचाती है।',
    },
    technicalExplanation: {
      en: 'Layer 1 specifies mechanical (RJ-45, LC/SC), electrical (voltage levels, impedance, twist rates), optical (wavelengths 850nm/1310nm/1550nm), and procedural parameters of physical links. Key metrics include Bandwidth (Hz / bps), Throughput, Propagation Delay, Signal Attenuation (dB/km), Signal-to-Noise Ratio (SNR), and Electromagnetic Interference (EMI — copper is susceptible; fiber is immune).',
      hi: 'लेयर 1 केबल, कनेक्टर, वोल्टेज स्तर, प्रकाश तरंगदैर्ध्य और बिट दर (बैंडविड्थ) तय करती है। लंबी दूरी पर सिग्नल कमजोर होने को अटेन्युएशन कहते हैं। तांबे की केबल पर विद्युत शोर (EMI) का असर होता है, जबकि ऑप्टिकल फ़ाइबर EMI से पूरी तरह सुरक्षित है।',
    },
    analogy: {
      title: { en: 'Highways, Railway Tracks, and Air Corridors', hi: 'सड़कें, रेल की पटरियाँ और हवाई मार्ग' },
      description: {
        en: 'No matter how well a parcel is addressed, it needs an actual paved road, rail track, or runway to physically travel. Layer 1 is the physical infrastructure carrying bits from point A to point B.',
        hi: 'पार्सल पर पता कितना भी सही क्यों न लिखा हो, उसे जाने के लिए असली सड़क या पटरी चाहिए। लेयर 1 वही भौतिक मार्ग है जिस पर बिट्स यात्रा करते हैं।',
      },
    },
    visualDemoGuide: {
      en: 'Switch live between Copper Twisted-Pair Electrical Pulses, Glass Fiber Optic Light Beams, and Wireless Radio Waves in 3D, and slide distance or interference to observe attenuation.',
      hi: '3D में तांबे की केबल, ऑप्टिकल फ़ाइबर की लेज़र रोशनी और वायरलेस रेडियो तरंगों के बीच स्विच करें और दूरी के साथ सिग्नल क्षीणन देखें।',
    },
    practicalExample: {
      title: { en: 'Encoding "HI" into Raw Bits and Copper vs Fiber Pulses', hi: '"HI" को बाइनरी बिट्स और भौतिक सिग्नल में बदलना' },
      steps: [
        { en: 'ASCII "H" (72) = 01001000 and "I" (73) = 01001001.', hi: 'अक्षर "H" = 01001000 और "I" = 01001001 बाइनरी बिट्स बनते हैं।' },
        { en: 'On Copper Cat6, 1s and 0s modulate differential voltage pairs; EMI noise increases past 100 m.', hi: 'तांबे की केबल में 0 और 1 वोल्टेज पल्स बनते हैं जो 100 मीटर के बाद कमजोर पड़ने लगते हैं।' },
        { en: 'On Single-Mode Fiber, laser pulses carry the same bits cleanly over 10+ km immune to EMI.', hi: 'ऑप्टिकल फ़ाइबर में लेज़र पल्स बिना किसी विद्युत हस्तक्षेप के किलोमीटरों तक साफ जाते हैं।' },
      ],
    },
    headerFields: ['Raw Bitstream (01001000...)', 'Voltage / Light / RF Modulation', 'Clock Synchronization Signal', 'Physical Media & Connector Spec'],
    examBank: [
      {
        type: 'definition',
        question: { en: 'What is Signal Attenuation at the Physical Layer?', hi: 'फ़िज़िकल लेयर में सिग्नल अटेन्युएशन क्या है?' },
        answer: { en: 'The progressive loss of signal strength (voltage, optical power, or RF amplitude) as it travels across distance through a medium, mitigated by repeaters or fiber optics.', hi: 'दूरी बढ़ने के साथ सिग्नल की शक्ति का धीरे-धीरे कम होना अटेन्युएशन कहलाता है, जिसे रिपीटर या फ़ाइबर से कम किया जाता है।' },
      },
      {
        type: 'short',
        question: { en: 'Give three advantages of Optical Fiber over Copper UTP cable.', hi: 'तांबे की केबल की तुलना में ऑप्टिकल फ़ाइबर के तीन लाभ लिखें।' },
        answer: { en: '1) Much higher bandwidth/speed, 2) Longer transmission distance with very low attenuation, and 3) Complete immunity to electromagnetic interference (EMI) and crosstalk.', hi: '1) बहुत अधिक बैंडविड्थ/स्पीड, 2) लंबी दूरी तक कम सिग्नल लॉस, और 3) विद्युत हस्तक्षेप (EMI) से पूर्ण सुरक्षा।' },
      },
      {
        type: 'interview',
        question: { en: 'Why are wires twisted in pairs inside an Ethernet Cat6 cable?', hi: 'ईथरनेट केबल के अंदर तारों को जोड़े में क्यों मरोड़ा (twist) जाता है?' },
        answer: { en: 'Twisting ensures both wires in a differential pair receive nearly identical external electromagnetic interference (EMI), which cancels out at the receiver, dramatically reducing crosstalk and noise.', hi: 'तारों को मरोड़ने से बाहरी विद्युत शोर (EMI) दोनों तारों पर बराबर असर डालता है और रिसीवर पर कैंसल हो जाता है, जिससे डेटा सुरक्षित रहता है।' },
      },
    ],
  },
];

export function getLayerById(id: number): OsiLayerData {
  return OSI_LAYERS.find((l) => l.id === id) || OSI_LAYERS[0];
}
