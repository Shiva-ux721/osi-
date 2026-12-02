import React from 'react';
import {
  LanguageMode,
  LearningMode,
  LearningProgress,
  NavSection,
} from '../types/osi';
import { OsiStackScene } from '../three/OsiStackScene';
import { OSI_LAYERS } from '../data/osiLayers';
import { ArrowRight } from 'lucide-react';

interface HomeDashboardProps {
  selectedLayer: number;
  onSelectLayer: (id: number) => void;
  language: LanguageMode;
  learningMode: LearningMode;
  onSetLearningMode: (m: LearningMode) => void;
  progress: LearningProgress;
  dark: boolean;
  onNavigate: (section: NavSection, layerId?: number) => void;
}

const LEARNING_MODES: { id: LearningMode; title: string; desc: string }[] = [
  { id: 'beginner', title: 'Mode A · Beginner', desc: 'Simple English & Hindi with everyday analogies.' },
  { id: 'technical', title: 'Mode B · Technical', desc: 'Protocols, headers, addressing, and PDUs.' },
  { id: 'visual', title: 'Mode C · Visual 3D', desc: 'Animated 3D stacks, flow diagrams, and demos.' },
  { id: 'practical', title: 'Mode D · Practical Lab', desc: 'Live DNS, CRC-32, IPv4 subnets, and signals.' },
  { id: 'exam', title: 'Mode E · Exam Prep', desc: 'Definitions, short/long answers, viva & MCQs.' },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  selectedLayer,
  onSelectLayer,
  language,
  learningMode,
  onSetLearningMode,
  progress,
  dark,
  onNavigate,
}) => {
  const labModules: {
    section: NavSection;
    num: string;
    title: string;
    subtitle: string;
    meta: string;
  }[] = [
    {
      section: 'explorer',
      num: '01',
      title: '3D OSI Architecture Explorer',
      subtitle: 'Rotate, zoom, explode, and inspect all seven vertically stacked 3D networking layers.',
      meta: 'Interactive WebGL · Exploded & Assembled Views',
    },
    {
      section: 'layers',
      num: '02',
      title: 'Seven Layer Learning Centre',
      subtitle: 'Five independent explanation modes per layer with dedicated 3D demos and live experiments.',
      meta: `${progress.exploredLayers.length}/7 Layers Studied · English & हिन्दी`,
    },
    {
      section: 'transmission',
      num: '03',
      title: 'Encapsulation & Decapsulation Simulator',
      subtitle: 'Trace "HELLO WORLD" step-by-step down Computer A, across bits, and up Computer B.',
      meta: '15 Granular Steps · Live PDU Header Inspector',
    },
    {
      section: 'topology',
      num: '04',
      title: 'Interactive 3D Network Topology Lab',
      subtitle: 'Build Bus, Star, Ring, Mesh, Tree, and Hybrid networks with routers, switches, and cables.',
      meta: `${progress.topologiesTested.length}/6 Topologies Tested · BFS Packet Routing`,
    },
    {
      section: 'comparison',
      num: '05',
      title: 'OSI vs TCP/IP 3D Comparison',
      subtitle: 'Compare the 7-layer OSI conceptual reference against the 4-layer practical TCP/IP model.',
      meta: 'Synchronized 3D Bridges · Real-World Nuances',
    },
    {
      section: 'troubleshooting',
      num: '06',
      title: 'Network Troubleshooting Simulator',
      subtitle: 'Diagnose 10 single-fault and 2 multi-fault network outages using CLI probes and 3D cues.',
      meta: `${progress.solvedTroubleshootingIds.length}/12 Cases Solved · Bottom-Up Diagnostics`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Split Section (2-column stretched balance) */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
              Virtual Computer Networking Laboratory · Bilingual English &amp; हिन्दी
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Explore, Simulate, and Master All Seven OSI Layers in Interactive 3D
            </h1>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
              {language === 'hi'
                ? 'कंप्यूटर नेटवर्किंग के सातों OSI लेयर को इंटरैक्टिव 3D मॉडल, लाइव एन्कैप्सुलेशन, टोपोलॉजी लैब, ट्रबलशूटिंग और हिंदी-अंग्रेज़ी प्रयोगों के साथ सीखें।'
                : 'Step inside a hands-on 3D networking lab. Separate the seven OSI layers, trace live encapsulation headers, wire custom topologies, diagnose real-world faults, and test your knowledge.'}
            </p>
            {language === 'both' && (
              <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                सातों OSI परतों को 3D विज़ुअलाइज़ेशन, लाइव डेटा एन्कैप्सुलेशन, नेटवर्क टोपोलॉजी और प्रैक्टिकल लैब के साथ हिंदी व अंग्रेज़ी में समझें।
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('explorer')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Launch 3D OSI Explorer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('transmission')}
                className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                Watch Encapsulation
              </button>
            </div>

            {/* Quick 7-Layer Direct Jump Row */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 mb-2">Jump directly to any OSI Layer:</div>
              <div className="flex flex-wrap gap-1.5">
                {OSI_LAYERS.map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => onNavigate('layers', layer.id)}
                    className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    <span style={{ color: layer.color }}>L{layer.id}</span> {layer.shortName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live 3D OSI Stack Focal Anchor */}
        <div className="lg:col-span-6 min-h-[430px]">
          <OsiStackScene
            selectedLayer={selectedLayer}
            onSelectLayer={(id) => {
              onSelectLayer(id);
            }}
            dark={dark}
            compact
          />
        </div>
      </section>

      {/* Learning Style Selector Strip (Modes A–E) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Choose Your Learning Mode
          </h2>
          <span className="text-xs text-slate-500">
            Adapts explanations and default tabs across the Learning Centre
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {LEARNING_MODES.map((m) => {
            const active = learningMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSetLearningMode(m.id)}
                className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {m.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  {m.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Core Laboratory Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Virtual Laboratory Modules
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
          >
            View Learning Progress →
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {labModules.map((mod) => (
            <button
              key={mod.section}
              type="button"
              onClick={() => onNavigate(mod.section)}
              className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 hover:border-cyan-500/60 transition-colors cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-500">{mod.meta}</div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors">
                  {mod.num}. {mod.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {mod.subtitle}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                <span>Open Module</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
