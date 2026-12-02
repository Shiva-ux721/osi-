export type LanguageMode = 'en' | 'hi' | 'both';
export type ThemeMode = 'dark' | 'light';
export type LearningMode = 'beginner' | 'technical' | 'visual' | 'practical' | 'exam';

export type NavSection =
  | 'home'
  | 'explorer'
  | 'layers'
  | 'transmission'
  | 'topology'
  | 'comparison'
  | 'troubleshooting'
  | 'quiz'
  | 'progress';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface ProtocolItem {
  name: string;
  port?: string;
  summary: BilingualText;
}

export interface ExamQA {
  question: BilingualText;
  answer: BilingualText;
  type: 'definition' | 'short' | 'long' | 'viva' | 'interview';
}

export interface OsiLayerData {
  id: number; // 7 down to 1
  key: string;
  name: BilingualText;
  shortName: string;
  color: string;
  hexColor: number;
  pdu: string;
  pduHindi: string;
  addressing: string;
  devices: string[];
  protocols: ProtocolItem[];
  coreConcept: BilingualText;
  simpleExplanation: BilingualText;
  technicalExplanation: BilingualText;
  analogy: {
    title: BilingualText;
    description: BilingualText;
  };
  visualDemoGuide: BilingualText;
  practicalExample: {
    title: BilingualText;
    steps: BilingualText[];
  };
  headerFields: string[];
  examBank: ExamQA[];
}

export type QuizDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type QuizQuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'match'
  | 'identify_layer'
  | 'scenario'
  | 'troubleshooting';

export interface MatchPair {
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: string;
  layer: number; // 1-7
  difficulty: QuizDifficulty;
  type: QuizQuestionType;
  prompt: BilingualText;
  options?: string[];
  correctAnswer: string; // For match, JSON encoded or handled via pairs
  acceptableAnswers?: string[]; // For fill in the blank
  matchPairs?: MatchPair[];
  explanation: BilingualText;
}

export type DeviceKind =
  | 'desktop'
  | 'laptop'
  | 'server'
  | 'router'
  | 'switch'
  | 'hub'
  | 'wap';

export type CableKind = 'ethernet' | 'fiber' | 'wireless';

export type TopologyPreset = 'bus' | 'star' | 'ring' | 'mesh' | 'tree' | 'hybrid';

export interface TopologyDevice {
  id: string;
  label: string;
  kind: DeviceKind;
  ip: string;
  subnet: string;
  mac: string;
  x: number;
  z: number;
  online: boolean;
}

export interface TopologyLink {
  id: string;
  from: string;
  to: string;
  cable: CableKind;
  active: boolean;
}

export interface DiagnosticCommandOutput {
  command: string;
  label: string;
  brokenOutput: string;
  fixedOutput: string;
}

export interface FaultItem {
  id: string;
  layer: number;
  faultType: string;
  cause: BilingualText;
  fixActionLabel: BilingualText;
  solutionExplanation: BilingualText;
}

export interface TroubleshootingScenario {
  id: string;
  title: BilingualText;
  difficulty: 'standard' | 'advanced';
  isMultiFault?: boolean;
  symptom: BilingualText;
  networkSummary: string;
  visualFaultType:
    | 'cable_cut'
    | 'wrong_ip'
    | 'mac_conflict'
    | 'dns_fail'
    | 'router_down'
    | 'packet_loss'
    | 'high_latency'
    | 'wrong_port'
    | 'tcp_fail'
    | 'wifi_interference'
    | 'multi_fault';
  faults: FaultItem[];
  diagnostics: DiagnosticCommandOutput[];
}

export interface QuizAttemptRecord {
  id: string;
  date: string;
  score: number;
  total: number;
  difficulty: QuizDifficulty | 'all';
  layerAccuracy: Record<number, { correct: number; total: number }>;
}

export interface LearningProgress {
  exploredLayers: number[];
  completedExperiments: number[];
  encapsulationRuns: number;
  topologiesTested: TopologyPreset[];
  solvedTroubleshootingIds: string[];
  quizHistory: QuizAttemptRecord[];
}
