import React, { useEffect, useState } from 'react';
import { OSI_LAYERS, getLayerById } from '../data/osiLayers';
import { LanguageMode, LearningMode } from '../types/osi';
import { BilingualBlock } from './BilingualBlock';
import { LayerDemoParams, LayerDemoScene } from '../three/LayerDemoScene';
import { LayerPracticalLabs } from './LayerPracticalLabs';
import { BookOpen, Cpu, Lightbulb, Box, FlaskConical, GraduationCap } from 'lucide-react';

interface LayerLearningCentreProps {
  selectedLayer: number;
  onSelectLayer: (id: number) => void;
  language: LanguageMode;
  learningMode: LearningMode;
  dark: boolean;
  onLayerExplored: (id: number) => void;
  onExperimentCompleted: (id: number) => void;
}

type ExplanationTab = 'simple' | 'technical' | 'analogy' | 'demo3d' | 'practical' | 'exam';

export const LayerLearningCentre: React.FC<LayerLearningCentreProps> = ({
  selectedLayer,
  onSelectLayer,
  language,
  learningMode,
  dark,
  onLayerExplored,
  onExperimentCompleted,
}) => {
  const [activeTab, setActiveTab] = useState<ExplanationTab>('simple');
  const [demoParams, setDemoParams] = useState<LayerDemoParams>({
    l7Mode: 'https',
    l6Encrypted: true,
    l6Compressed: true,
    l5State: 'open',
    l5Checkpoints: 3,
    l4Protocol: 'tcp',
    l4PacketLoss: false,
    l3Route: 'direct',
    l3TtlExpired: false,
    l2Mode: 'unicast',
    l1Medium: 'fiber',
    l1Distance: 35,
  });

  // Automatically align default tab when user changes global Learning Mode
  useEffect(() => {
    if (learningMode === 'beginner') setActiveTab('simple');
    else if (learningMode === 'technical') setActiveTab('technical');
    else if (learningMode === 'visual') setActiveTab('demo3d');
    else if (learningMode === 'practical') setActiveTab('practical');
    else if (learningMode === 'exam') setActiveTab('exam');
  }, [learningMode]);

  useEffect(() => {
    onLayerExplored(selectedLayer);
  }, [selectedLayer, onLayerExplored]);

  const layer = getLayerById(selectedLayer);

  const tabs: { id: ExplanationTab; label: string; icon: React.ReactNode }[] = [
    { id: 'simple', label: '1. Simple Guide', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'technical', label: '2. Technical', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'analogy', label: '3. Real Analogy', icon: <Lightbulb className="w-3.5 h-3.5" /> },
    { id: 'demo3d', label: '4. 3D Demo', icon: <Box className="w-3.5 h-3.5" /> },
    { id: 'practical', label: '5. Practical Lab', icon: <FlaskConical className="w-3.5 h-3.5" /> },
    { id: 'exam', label: 'Exam & Viva Prep', icon: <GraduationCap className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left 7-Layer Stack Selector */}
      <div className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-3">
        <div className="px-2 pb-2.5 mb-2 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Seven OSI Layers
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Select any layer (L7 → L1)</p>
        </div>
        <div className="space-y-1.5">
          {OSI_LAYERS.map((item) => {
            const active = item.id === selectedLayer;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLayer(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-800 text-white'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-xs font-bold tabular-nums"
                      style={{ color: item.color }}
                    >
                      L{item.id}
                    </span>
                    <span className="text-sm font-medium truncate">{item.shortName}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {item.pdu}
                  </div>
                </div>
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="lg:col-span-9 space-y-5">
        {/* Layer Header */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-2">
            <div className="flex items-center gap-3">
              <span
                className="font-mono text-sm font-bold px-2.5 py-1 rounded-md text-slate-950"
                style={{ backgroundColor: layer.color }}
              >
                Layer {layer.id}
              </span>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {language === 'hi' ? layer.name.hi : layer.name.en}
              </h2>
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>PDU: {layer.pdu}</span>
              <span aria-hidden="true">·</span>
              <span>{layer.addressing}</span>
            </div>
          </div>

          {language === 'both' && (
            <p className="text-sm font-medium text-cyan-700 dark:text-cyan-400 mb-2">
              {layer.name.hi}
            </p>
          )}

          <BilingualBlock text={layer.coreConcept} language={language} />

          {/* 5 Educational Modes + Exam Prep Segmented Bar */}
          <div className="mt-5 flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mode 1: Simple Beginner Explanation */}
        {activeTab === 'simple' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Beginner-Friendly Explanation
              </h3>
              <BilingualBlock text={layer.simpleExplanation} language={language} />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
                Step-by-Step Practical Example: {layer.practicalExample.title.en}
              </h3>
              <ol className="space-y-3">
                {layer.practicalExample.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      className="font-mono text-xs font-bold w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-slate-950 mt-0.5"
                      style={{ backgroundColor: layer.color }}
                    >
                      {idx + 1}
                    </span>
                    <BilingualBlock text={step} language={language} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {/* Mode 2: Detailed Technical Explanation */}
        {activeTab === 'technical' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Engineering &amp; Protocol Architecture
                </h3>
                <BilingualBlock text={layer.technicalExplanation} language={language} />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 mb-2">
                    Header &amp; Control Structure Fields
                  </h4>
                  <ul className="space-y-1.5 text-xs font-mono text-slate-700 dark:text-slate-300">
                    {layer.headerFields.map((hf, i) => (
                      <li key={i}>
                        {i + 1}. {hf}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 mb-2">
                    Key Hardware &amp; Software Components
                  </h4>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {layer.devices.join(' · ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Protocol Directory Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Layer {layer.id} Protocols &amp; Standards
                </h3>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {layer.protocols.map((p) => (
                  <div key={p.name} className="px-5 py-3 grid sm:grid-cols-12 gap-2 items-start">
                    <div className="sm:col-span-3 font-mono text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                      {p.name}
                      {p.port && (
                        <span className="block text-xs text-slate-500 font-normal">
                          Port {p.port}
                        </span>
                      )}
                    </div>
                    <div className="sm:col-span-9">
                      <BilingualBlock text={p.summary} language={language} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mode 3: Real-World Analogy */}
        {activeTab === 'analogy' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-6 space-y-4">
            <div className="text-xs font-mono text-slate-500">
              Real-World Mental Model · Layer {layer.id}
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? layer.analogy.title.hi : layer.analogy.title.en}
            </h3>
            {language === 'both' && (
              <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">
                {layer.analogy.title.hi}
              </p>
            )}
            <BilingualBlock
              text={layer.analogy.description}
              language={language}
              className="text-base leading-relaxed text-slate-700 dark:text-slate-200"
            />
          </div>
        )}

        {/* Mode 4: Interactive 3D Demonstration */}
        {activeTab === 'demo3d' && (
          <div className="space-y-4">
            <LayerDemoScene layerId={layer.id} dark={dark} params={demoParams} />
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  3D Visualization Controls
                </h3>
                {/* Layer-specific quick controls for the 3D scene */}
                <div className="flex flex-wrap gap-1.5">
                  {layer.id === 7 &&
                    (['https', 'http', 'dns', 'email'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDemoParams((p) => ({ ...p, l7Mode: m }))}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase cursor-pointer ${
                          demoParams.l7Mode === m
                            ? 'bg-cyan-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  {layer.id === 6 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setDemoParams((p) => ({ ...p, l6Compressed: !p.l6Compressed }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          demoParams.l6Compressed
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Compression: {demoParams.l6Compressed ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDemoParams((p) => ({ ...p, l6Encrypted: !p.l6Encrypted }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          demoParams.l6Encrypted
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        TLS Encryption: {demoParams.l6Encrypted ? 'ON' : 'OFF'}
                      </button>
                    </>
                  )}
                  {layer.id === 5 &&
                    (['open', 'paused', 'closed'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDemoParams((p) => ({ ...p, l5State: st }))}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                          demoParams.l5State === st
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Session: {st}
                      </button>
                    ))}
                  {layer.id === 4 && (
                    <>
                      {(['tcp', 'udp'] as const).map((pr) => (
                        <button
                          key={pr}
                          type="button"
                          onClick={() => setDemoParams((p) => ({ ...p, l4Protocol: pr }))}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase cursor-pointer ${
                            demoParams.l4Protocol === pr
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {pr}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setDemoParams((p) => ({ ...p, l4PacketLoss: !p.l4PacketLoss }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          demoParams.l4PacketLoss
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Packet Loss: {demoParams.l4PacketLoss ? 'ACTIVE' : 'OFF'}
                      </button>
                    </>
                  )}
                  {layer.id === 3 && (
                    <>
                      {(['direct', 'alternate'] as const).map((rt) => (
                        <button
                          key={rt}
                          type="button"
                          onClick={() => setDemoParams((p) => ({ ...p, l3Route: rt }))}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                            demoParams.l3Route === rt
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {rt} Path
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setDemoParams((p) => ({ ...p, l3TtlExpired: !p.l3TtlExpired }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          demoParams.l3TtlExpired
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        TTL Expiration: {demoParams.l3TtlExpired ? 'ON' : 'OFF'}
                      </button>
                    </>
                  )}
                  {layer.id === 2 &&
                    (['unicast', 'broadcast', 'vlan'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDemoParams((p) => ({ ...p, l2Mode: m }))}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                          demoParams.l2Mode === m
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  {layer.id === 1 &&
                    (['copper', 'fiber', 'wireless'] as const).map((med) => (
                      <button
                        key={med}
                        type="button"
                        onClick={() => setDemoParams((p) => ({ ...p, l1Medium: med }))}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                          demoParams.l1Medium === med
                            ? 'bg-cyan-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {med}
                      </button>
                    ))}
                </div>
              </div>
              <BilingualBlock text={layer.visualDemoGuide} language={language} />
            </div>
          </div>
        )}

        {/* Mode 5: Practical Networking Lab */}
        {activeTab === 'practical' && (
          <div className="space-y-4">
            <LayerPracticalLabs
              layerId={layer.id}
              onExperimentRun={onExperimentCompleted}
              onSyncDemoParams={(patch) => setDemoParams((p) => ({ ...p, ...patch }))}
            />
            <LayerDemoScene layerId={layer.id} dark={dark} params={demoParams} />
          </div>
        )}

        {/* Mode E: Exam, Viva & Interview Preparation */}
        {activeTab === 'exam' && (
          <div className="space-y-3">
            {layer.examBank.map((qa, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-2.5"
              >
                <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400 capitalize">
                  {qa.type} Question · Layer {layer.id}
                </div>
                <BilingualBlock
                  text={qa.question}
                  language={language}
                  className="font-display font-semibold text-base text-slate-900 dark:text-white"
                  hiClassName="text-sm font-medium text-slate-600 dark:text-slate-300 mt-1"
                />
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <BilingualBlock text={qa.answer} language={language} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
