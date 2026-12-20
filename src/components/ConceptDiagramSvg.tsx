import React, { useState } from 'react';
import { ConceptNode } from '../types/lesson';

interface ConceptDiagramSvgProps {
  title: string;
  subtitle: string;
  nodes: ConceptNode[];
}

export const ConceptDiagramSvg: React.FC<ConceptDiagramSvgProps> = ({
  title,
  subtitle,
  nodes,
}) => {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');
  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const count = Math.max(1, nodes.length);
  const svgWidth = 860;
  const svgHeight = 200;
  const boxWidth = Math.min(180, Math.floor((svgWidth - 40 - (count - 1) * 32) / count));
  const totalRowWidth = count * boxWidth + (count - 1) * 32;
  const startX = Math.max(20, (svgWidth - totalRowWidth) / 2);

  return (
    <section
      aria-labelledby="svg-diagram-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
    >
      <div>
        <h3 id="svg-diagram-heading" className="font-display text-lg font-bold text-slate-900">
          {title}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      {/* Interactive SVG Flow Diagram */}
      <div className="overflow-x-auto bg-slate-50 border border-slate-200 rounded-xl p-4">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[620px] h-auto"
          role="img"
          aria-label={title}
        >
          <defs>
            <marker
              id="arrow-flow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
            </marker>
          </defs>

          {nodes.map((node, idx) => {
            const x = startX + idx * (boxWidth + 32);
            const y = 45;
            const boxHeight = 110;
            const isSelected = node.id === selectedNode?.id;

            return (
              <g key={node.id}>
                {/* Connector Arrow to next node */}
                {idx < nodes.length - 1 && (
                  <line
                    x1={x + boxWidth + 4}
                    y1={y + boxHeight / 2}
                    x2={x + boxWidth + 26}
                    y2={y + boxHeight / 2}
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    markerEnd="url(#arrow-flow)"
                  />
                )}

                <g
                  onClick={() => setSelectedId(node.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  aria-label={`Xem chi tiết ${node.label}`}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={boxWidth}
                    height={boxHeight}
                    rx="12"
                    fill={isSelected ? '#0284C7' : '#FFFFFF'}
                    stroke={isSelected ? '#0284C7' : '#BAE6FD'}
                    strokeWidth={isSelected ? '2.5' : '1.5'}
                  />
                  <text
                    x={x + boxWidth / 2}
                    y={y + 42}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#0F172A'}
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.label.length > 21 ? `${node.label.slice(0, 19)}…` : node.label}
                  </text>
                  <text
                    x={x + boxWidth / 2}
                    y={y + 70}
                    textAnchor="middle"
                    fill={isSelected ? '#E0F2FE' : '#64748B'}
                    fontSize="11.5"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {node.role.length > 24 ? `${node.role.slice(0, 22)}…` : node.role}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector */}
      {selectedNode && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="lg:col-span-7 space-y-1.5">
            <p className="text-xs font-semibold text-sky-700">{selectedNode.role}</p>
            <h4 className="font-display text-base font-bold text-slate-900">
              {selectedNode.label}
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">{selectedNode.description}</p>
          </div>
          {selectedNode.exampleCode && (
            <div className="lg:col-span-5 bg-white border border-slate-200 border-l-4 border-l-sky-600 p-4 rounded-lg space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-700">
                Ghi chú &amp; Ví dụ
              </p>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedNode.exampleCode}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
