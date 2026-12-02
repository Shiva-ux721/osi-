import React, { useState } from 'react';
import { OSI_LAYERS } from '../data/osiLayers';
import { MODEL_COMPARISON_TABLE, TCPIP_LAYERS } from '../data/tcpIpComparison';
import { LanguageMode } from '../types/osi';
import { ComparisonScene } from '../three/ComparisonScene';
import { BilingualBlock } from './BilingualBlock';

interface ComparisonViewProps {
  language: LanguageMode;
  dark: boolean;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ language, dark }) => {
  const [selectedTcpId, setSelectedTcpId] = useState(4);

  const activeTcp = TCPIP_LAYERS.find((t) => t.id === selectedTcpId) || TCPIP_LAYERS[0];
  const mappedOsi = OSI_LAYERS.filter((l) => activeTcp.mappedOsiLayers.includes(l.id));

  const handleSelectOsi = (osiId: number) => {
    const match = TCPIP_LAYERS.find((t) => t.mappedOsiLayers.includes(osiId));
    if (match) setSelectedTcpId(match.id);
  };

  return (
    <div className="space-y-6">
      <ComparisonScene
        selectedTcpIpId={selectedTcpId}
        onSelectTcpIp={setSelectedTcpId}
        onSelectOsi={handleSelectOsi}
        dark={dark}
      />

      {/* Interactive Layer Mapping Selector */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4 space-y-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Select a TCP/IP Layer to Compare Mapping
          </h3>
          {TCPIP_LAYERS.map((tl) => {
            const active = tl.id === selectedTcpId;
            return (
              <button
                key={tl.id}
                type="button"
                onClick={() => setSelectedTcpId(tl.id)}
                className={`w-full text-left px-3.5 py-3 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-800 text-white'
                    : 'bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div>
                  <div className="font-display font-semibold text-sm">
                    TCP/IP Layer {tl.id}: {tl.shortName}
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-0.5">
                    Maps to OSI Layer {tl.mappedOsiLayers.join(', ')}
                  </div>
                </div>
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: tl.color }}
                />
              </button>
            );
          })}
        </div>

        {/* Comparison Detail Card */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-4">
          <div>
            <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
              Layer Mapping Alignment · TCP/IP Layer {activeTcp.id} ↔ OSI L
              {activeTcp.mappedOsiLayers.join(' + L')}
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
              {language === 'hi' ? activeTcp.name.hi : activeTcp.name.en}
            </h3>
          </div>

          <BilingualBlock text={activeTcp.description} language={language} />

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 mb-2">
              Corresponding OSI Layers
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              {mappedOsi.map((o) => (
                <div
                  key={o.id}
                  className="rounded-lg p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <div className="font-mono text-xs font-bold" style={{ color: o.color }}>
                    OSI Layer {o.id}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {o.shortName}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{o.pdu}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">Real-World Protocols</div>
              <div className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed">
                {activeTcp.protocols.join(' · ')}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">Key Architectural Nuance</div>
              <BilingualBlock
                text={activeTcp.differences}
                language={language}
                className="text-xs leading-relaxed text-slate-700 dark:text-slate-300"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Structured Side-by-Side Comparison Matrix */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            OSI Reference Model vs TCP/IP Suite — Architectural Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-3 px-5 font-semibold">Criterion</th>
                <th className="py-3 px-5 font-semibold">OSI Model (7 Layers)</th>
                <th className="py-3 px-5 font-semibold">TCP/IP Model (4 Layers)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {MODEL_COMPARISON_TABLE.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-5 font-medium text-slate-900 dark:text-white">
                    {language === 'hi' ? row.aspect.hi : row.aspect.en}
                  </td>
                  <td className="py-3 px-5 text-slate-700 dark:text-slate-300">
                    <BilingualBlock text={row.osi} language={language} className="text-xs" hiClassName="text-xs text-slate-500 mt-1" />
                  </td>
                  <td className="py-3 px-5 text-slate-700 dark:text-slate-300">
                    <BilingualBlock text={row.tcpip} language={language} className="text-xs" hiClassName="text-xs text-slate-500 mt-1" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
