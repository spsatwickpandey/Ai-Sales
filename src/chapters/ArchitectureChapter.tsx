import React, { useMemo, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  MarkerType,
  Handle,
  Position,
  NodeProps,
} from '@xyflow/react'
import { Layers, ArrowRightLeft, FileCode2, Info } from 'lucide-react'
import { ARCH_EDGES, ARCH_NODES } from '../data/architectureData'
import { ArchEdgeDetail, ArchNodeDetail } from '../types/learning'
import { CodeViewer } from '../components/CodeViewer'

const LAYER_STYLES: Record<ArchNodeDetail['layer'], { border: string; badge: string; glow: string }> = {
  client: { border: 'border-slate-500', badge: 'bg-slate-700 text-slate-200', glow: '' },
  frontend: { border: 'border-sky-500', badge: 'bg-sky-500/20 text-sky-300', glow: 'shadow-sky-500/10' },
  api: { border: 'border-blue-500', badge: 'bg-blue-500/20 text-blue-300', glow: 'shadow-blue-500/10' },
  service: { border: 'border-indigo-500', badge: 'bg-indigo-500/20 text-indigo-300', glow: 'shadow-indigo-500/10' },
  orchestration: { border: 'border-cyan-400', badge: 'bg-cyan-500/20 text-cyan-300', glow: 'shadow-cyan-500/20' },
  agent: { border: 'border-emerald-500', badge: 'bg-emerald-500/20 text-emerald-300', glow: 'shadow-emerald-500/15' },
  tool: { border: 'border-amber-500', badge: 'bg-amber-500/20 text-amber-300', glow: 'shadow-amber-500/10' },
  data: { border: 'border-purple-500', badge: 'bg-purple-500/20 text-purple-300', glow: 'shadow-purple-500/10' },
  llm: { border: 'border-pink-500', badge: 'bg-pink-500/20 text-pink-300', glow: 'shadow-pink-500/15' },
  observability: { border: 'border-teal-500', badge: 'bg-teal-500/20 text-teal-300', glow: '' },
}

const ArchCustomNode: React.FC<NodeProps> = ({ data, selected }) => {
  const detail = data.detail as ArchNodeDetail
  const style = LAYER_STYLES[detail.layer]
  return (
    <div
      className={`px-3.5 py-2.5 rounded-xl bg-[#0b1324] border-2 transition-all min-w-[185px] max-w-[215px] shadow-lg ${
        selected ? 'border-cyan-300 ring-2 ring-cyan-400/40 scale-[1.03]' : style.border
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-cyan-400 !w-2.5 !h-2.5" />
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${style.badge}`}>
          {detail.layer}
        </span>
      </div>
      <div className="text-xs font-bold text-white leading-tight">{detail.label}</div>
      <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{detail.subtitle}</div>
      <Handle type="source" position={Position.Right} className="!bg-cyan-400 !w-2.5 !h-2.5" />
    </div>
  )
}

const nodeTypes = { archNode: ArchCustomNode }

interface ArchitectureChapterProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

export const ArchitectureChapter: React.FC<ArchitectureChapterProps> = ({ onOpenFile }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('supervisor')
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)

  const selectedNode = useMemo(
    () => ARCH_NODES.find((n) => n.id === selectedNodeId) || null,
    [selectedNodeId]
  )
  const selectedEdge = useMemo<ArchEdgeDetail | null>(
    () => (selectedEdgeId ? ARCH_EDGES.find((e) => e.id === selectedEdgeId) || null : null),
    [selectedEdgeId]
  )

  const nodes: Node[] = useMemo(
    () =>
      ARCH_NODES.map((n) => ({
        id: n.id,
        type: 'archNode',
        position: n.position,
        data: { detail: n },
        selected: !selectedEdgeId && n.id === selectedNodeId,
      })),
    [selectedNodeId, selectedEdgeId]
  )

  const edges: Edge[] = useMemo(
    () =>
      ARCH_EDGES.map((e) => {
        const isActive = e.id === selectedEdgeId
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          animated: isActive || e.source === 'supervisor' || e.target === 'supervisor',
          style: {
            stroke: isActive ? '#22d3ee' : '#475569',
            strokeWidth: isActive ? 2.8 : 1.6,
          },
          labelStyle: {
            fill: isActive ? '#67e8f9' : '#94a3b8',
            fontSize: 10,
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: '#070d1a',
            fillOpacity: 0.9,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isActive ? '#22d3ee' : '#64748b',
          },
        }
      }),
    [selectedEdgeId]
  )

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/15 px-4 py-3 text-xs text-cyan-200 flex items-center gap-2">
        <Info className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>
          <strong>Interactive Explorer:</strong> Drag, pan, and zoom the diagram below. Click any{' '}
          <strong>component box</strong> to inspect its exact Python file, inputs/outputs, and source code,
          or click any <strong>arrow</strong> to see what triggers the call and what payload travels across it.
        </span>
      </div>

      <div className="h-[540px] rounded-2xl border border-slate-800 bg-[#060b16] overflow-hidden shadow-2xl">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.35}
          maxZoom={1.6}
          onNodeClick={(_, node) => {
            setSelectedEdgeId(null)
            setSelectedNodeId(node.id)
          }}
          onEdgeClick={(_, edge) => {
            setSelectedEdgeId(edge.id)
          }}
        >
          <Background color="#1e293b" gap={20} size={1} />
          <Controls />
          <MiniMap nodeColor="#22d3ee" maskColor="rgba(6, 11, 22, 0.8)" />
        </ReactFlow>
      </div>

      {/* Inspector Panel */}
      {selectedEdge ? (
        <div className="rounded-2xl border border-cyan-500/40 bg-[#0b1324] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">
                Connection: {selectedEdge.source} → {selectedEdge.target} ({selectedEdge.label})
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              {selectedEdge.mode}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm">
            <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
              <div>
                <span className="text-slate-400 font-semibold">Trigger:</span>{' '}
                <span className="text-slate-200">{selectedEdge.trigger}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold">Function Executed:</span>{' '}
                <code className="text-cyan-300 font-mono text-xs">{selectedEdge.functionExecuted}</code>
              </div>
            </div>
            <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
              <div>
                <span className="text-slate-400 font-semibold">Data Transferred:</span>{' '}
                <span className="text-slate-200">{selectedEdge.payloadTransferred}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold">Input / Output Shape:</span>{' '}
                <code className="text-emerald-300 font-mono text-xs">{selectedEdge.ioShape}</code>
              </div>
            </div>
          </div>

          <CodeViewer
            filePath={selectedEdge.fileRef}
            startLine={Math.max(1, selectedEdge.lineRange[0] - 3)}
            endLine={selectedEdge.lineRange[1] + 5}
            highlightLines={selectedEdge.lineRange}
            onOpenFullFile={onOpenFile}
          />
        </div>
      ) : selectedNode ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-cyan-400" />
              <div>
                <h2 className="text-lg font-bold text-white">{selectedNode.label}</h2>
                <div className="text-xs font-mono text-cyan-300">
                  {selectedNode.filePath} (L{selectedNode.lineRange[0]}–{selectedNode.lineRange[1]})
                </div>
              </div>
            </div>
            <button
              onClick={() => onOpenFile(selectedNode.filePath, selectedNode.lineRange)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-semibold hover:bg-cyan-500/25 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              Open Full Source
            </button>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{selectedNode.purpose}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4">
              <div className="font-semibold text-cyan-400 uppercase tracking-wider mb-1.5">
                Classes & Functions
              </div>
              <ul className="space-y-1 font-mono text-slate-200">
                {selectedNode.classesAndFunctions.map((cf) => (
                  <li key={cf}>• {cf}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
              <div>
                <div className="font-semibold text-emerald-400 uppercase tracking-wider mb-1">
                  Incoming Connections
                </div>
                <ul className="text-slate-300 space-y-0.5">
                  {selectedNode.incoming.map((inc) => (
                    <li key={inc}>← {inc}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-400 uppercase tracking-wider mb-1">
                  Outgoing Connections
                </div>
                <ul className="text-slate-300 space-y-0.5">
                  {selectedNode.outgoing.map((out) => (
                    <li key={out}>→ {out}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
              <div>
                <span className="font-semibold text-slate-400">Receives:</span>{' '}
                <span className="text-slate-200">{selectedNode.dataIn}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-400">Returns:</span>{' '}
                <span className="text-slate-200">{selectedNode.dataOut}</span>
              </div>
              <div>
                <span className="font-semibold text-cyan-300">Why Needed:</span>{' '}
                <span className="text-slate-300">{selectedNode.whyNecessary}</span>
              </div>
            </div>
          </div>

          <CodeViewer
            filePath={selectedNode.filePath}
            startLine={selectedNode.lineRange[0]}
            endLine={Math.min(selectedNode.lineRange[1], selectedNode.lineRange[0] + 65)}
            highlightLines={selectedNode.lineRange}
            onOpenFullFile={onOpenFile}
          />
        </div>
      ) : null}
    </div>
  )
}
