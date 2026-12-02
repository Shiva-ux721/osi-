import React from 'react';
import { OSI_LAYERS, getLayerById } from '../data/osiLayers';
import { LanguageMode, NavSection } from '../types/osi';
import { OsiStackScene } from '../three/OsiStackScene';
import { BilingualBlock } from './BilingualBlock';
import { ArrowRight, FlaskConical, PlayCircle } from 'lucide-react';

interface OsiExplorerViewProps {
  selectedLayer: number;
  onSelectLayer: (id: number) => void;
  language: LanguageMode;
  dark: boolean;
  onNavigate: (section: NavSection) => void;
}

export const OsiExplorerView: React.FC<OsiExplorerViewProps> = ({
  selectedLayer,
  onSelectLayer,
  language,
  dark,
  onNavigate,
}) => {
  const layer = getLayerById(selectedLayer);

  return (
    <div className="grid xl:grid-cols-12 gap-5 items-stretch">
      {/* Primary Interactive 3D Viewport (Left 8 cols) */}
      <div className="xl:col-span-8 h-[600px] lg:h-[640px]">
        <OsiStackScene
          selectedLayer={selectedLayer}
          onSelectLayer={onSelectLayer}
          dark={dark}
        />
      </div>

      {/* Layer Inspector Sidebar (Right 4 cols — outside the WebGL canvas so zero occlusion!) */}
      <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* Quick Layer Strip */}
          <div className="grid grid-cols-7 gap-1">
            {OSI_LAYERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelectLayer(l.id)}
                className={`py-1.5 rounded-md font-mono text-xs font-bold transition-colors cursor-pointer ${
                  l.id === selectedLayer
                    ? 'text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                style={l.id === selectedLayer ? { backgroundColor: l.color } : undefined}
              >
                L{l.id}
              </button>
            ))}
          </div>

          <div className="pt-1">
            <div className="text-xs font-mono text-slate-500">
              Layer {layer.id} · PDU: {layer.pdu}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {language === 'hi' ? layer.name.hi : layer.name.en}
            </h2>
            {language === 'both' && (
              <p className="text-sm text-cyan-600 dark:text-cyan-400 mt-0.5">{layer.name.hi}</p>
            )}
          </div>

          <BilingualBlock text={layer.coreConcept} language={language} />

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">Core Protocols</div>
              <div className="text-sm font-mono text-slate-800 dark:text-slate-200">
                {layer.protocols.map((p) => p.name).join(' · ')}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">Network Devices</div>
              <div className="text-sm text-slate-700 dark:text-slate-300">
                {layer.devices.join(' · ')}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">Real-World Analogy</div>
              <div className="text-sm text-slate-700 dark:text-slate-300">
                {language === 'hi' ? layer.analogy.title.hi : layer.analogy.title.en}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('layers')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            <span>Open Layer {layer.id} Full Learning &amp; Lab</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('transmission')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-emerald-500" />
            <span>Simulate Encapsulation Flow</span>
          </button>
        </div>
      </div>
    </div>
  );
};
