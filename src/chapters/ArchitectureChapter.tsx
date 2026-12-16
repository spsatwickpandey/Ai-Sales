import React, { useCallback, useMemo, useState } from 'react'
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
  useNodesState,
} from '@xyflow/react'
import {
  Layers,
  ArrowRightLeft,
  FileCode2,
  Info,
  RotateCcw,
  Maximize2,
  Minimize2,
  Download,
  Image as ImageIcon,
  FileCode,
} from 'lucide-react'
import { ARCH_EDGES, ARCH_NODES } from '../data/architectureData'
import { ArchEdgeDetail, ArchNodeDetail } from '../types/learning'
import { CodeViewer } from '../components/CodeViewer'
import {
  downloadArchitecturePng,
  downloadArchitectureSvg,
  downloadStandaloneInteractiveHtml,
} from '../utils/exportArchitectureMap'

const LAYER_STYLES: Record<ArchNodeDetail['layer'], { border: string; badge: string }> = {
  client: { border: 'border-slate-500', badge: 'bg-slate-700 text-slate-200' },
  frontend: { border: 'border-sky-500', badge: 'bg-sky-500/20 text-sky-300' },
  api: { border: 'border-blue-500', badge: 'bg-blue-500/20 text-blue-300' },
  service: { border: 'border-indigo-500', badge: 'bg-indigo-500/20 text-indigo-300' },
  orchestration: { border: 'border-cyan-400', badge: 'bg-cyan-500/20 text-cyan-300' },
  agent: { border: 'border-emerald-500', badge: 'bg-emerald-500/20 text-emerald-300' },
  tool: { border: 'border-amber-500', badge: 'bg-amber-500/20 text-amber-300' },
  data: { border: 'border-purple-500', badge: 'bg-purple-500/20 text-purple-300' },
  llm: { border: 'border-pink-500', badge: 'bg-pink-500/20 text-pink-300' },
  observability: { border: 'border-teal-500', badge: 'bg-teal-500/20 text-teal-300' },
}

const ArchCustomNode: React.FC<NodeProps> = ({ data, selected }) => {
  const detail = data.detail as ArchNodeDetail
  const style = LAYER_STYLES[detail.layer]
  return (
    <div
      className={`px-4 py-3 rounded-xl bg-[#0b1324] border-2 transition-shadow min-w-[205px] max-w-[235px] shadow-lg cursor-grab active:cursor-grabbing ${
        selected ? 'border-cyan-300 ring-2 ring-cyan-400/40' : style.border
      }`}
    >
      <Handle
        id="target-left"
        type="target"
        position={Position.Left}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
      <Handle
        id="target-top"
        type="target"
        position={Position.Top}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
      <Handle
        id="target-bottom"
        type="target"
        position={Position.Bottom}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
      <Handle
        id="target-right"
        type="target"
        position={Position.Right}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />

      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${style.badge}`}>
          {detail.layer}
        </span>
      </div>
      <div className="text-xs font-bold text-white leading-tight">{detail.label}</div>
      <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{detail.subtitle}</div>

      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
      <Handle
        id="source-top"
        type="source"
        position={Position.Top}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
      <Handle
        id="source-bottom"
        type="source"
        position={Position.Bottom}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
      <Handle
        id="source-left"
        type="source"
        position={Position.Left}
        className="!bg-cyan-400 !w-2.5 !h-2.5"
      />
    </div>
  )
}

const nodeTypes = { archNode: ArchCustomNode }

const buildInitialNodes = (selectedNodeId: string | null): Node[] =>
  ARCH_NODES.map((n) => ({
    id: n.id,
    type: 'archNode',
    position: { ...n.position },
    data: { detail: n },
    selected: n.id === selectedNodeId,
  }))

interface ArchitectureChapterProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

export const ArchitectureChapter: React.FC<ArchitectureChapterProps> = ({ onOpenFile }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('supervisor')
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [expandedCanvas, setExpandedCanvas] = useState(false)

  const [rfNodes, setRfNodes, onNodesChange] = useNodesState(buildInitialNodes('supervisor'))

  const handleResetLayout = useCallback(() => {
    setRfNodes(buildInitialNodes(selectedEdgeId ? null : selectedNodeId))
  }, [setRfNodes, selectedEdgeId, selectedNodeId])

  const renderedNodes = useMemo(
    () =>
      rfNodes.map((n) => ({
        ...n,
        selected: !selectedEdgeId && n.id === selectedNodeId,
      })),
    [rfNodes, selectedEdgeId, selectedNodeId]
  )

  const selectedNode = useMemo(
    () => ARCH_NODES.find((n) => n.id === selectedNodeId) || null,
    [selectedNodeId]
  )
  const selectedEdge = useMemo<ArchEdgeDetail | null>(
    () => (selectedEdgeId ? ARCH_EDGES.find((e) => e.id === selectedEdgeId) || null : null),
    [selectedEdgeId]
  )

  const edges: Edge[] = useMemo(
    () =>
      ARCH_EDGES.map((e) => {
        const isEdgeSelected = e.id === selectedEdgeId
        const isConnectedToSelectedNode =
          !selectedEdgeId && (e.source === selectedNodeId || e.target === selectedNodeId)
        const isHighlighted = isEdgeSelected || isConnectedToSelectedNode

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle,
          targetHandle: e.targetHandle,
          type: 'smoothstep',
          pathOptions: { borderRadius: 18, offset: 28 },
          label: e.label,
          animated: isHighlighted,
          zIndex: isHighlighted ? 20 : 1,
          style: {
            stroke: isEdgeSelected
              ? '#22d3ee'
              : isConnectedToSelectedNode
              ? '#38bdf8'
              : '#475569',
            strokeWidth: isEdgeSelected ? 3 : isConnectedToSelectedNode ? 2.2 : 1.5,
          },
          labelStyle: {
            fill: isHighlighted ? '#67e8f9' : '#94a3b8',
            fontSize: 10.5,
            fontWeight: isHighlighted ? 700 : 500,
          },
          labelBgStyle: {
            fill: '#060b16',
            fillOpacity: 0.92,
          },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 4,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isHighlighted ? '#22d3ee' : '#64748b',
          },
        }
      }),
    [selectedEdgeId, selectedNodeId]
  )

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/15 px-4 py-3 text-xs text-cyan-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Interactive Explorer:</strong> <strong>Drag any block</strong> to rearrange it, pan/zoom the
            canvas, or click any <strong>node</strong> / <strong>arrow</strong> to inspect its source code.
            Selecting a node highlights all its incoming & outgoing arrows.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => downloadArchitecturePng(renderedNodes, ARCH_EDGES, 'dark')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 text-xs font-semibold cursor-pointer"
            title="Download high-resolution PNG image ready for PowerPoint"
          >
            <ImageIcon className="w-3.5 h-3.5 text-cyan-300" />
            PNG (PPT)
          </button>
          <button
            onClick={() => downloadArchitectureSvg(renderedNodes, ARCH_EDGES, 'light')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 text-xs font-semibold cursor-pointer"
            title="Download light-background scalable SVG vector for PowerPoint"
          >
            <Download className="w-3.5 h-3.5 text-emerald-300" />
            SVG (PPT Vector)
          </button>
          <button
            onClick={() => downloadStandaloneInteractiveHtml(renderedNodes, ARCH_EDGES)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-200 text-xs font-semibold cursor-pointer"
            title="Download standalone interactive HTML map without code panels"
          >
            <FileCode className="w-3.5 h-3.5 text-indigo-300" />
            Interactive HTML
          </button>
          <button
            onClick={handleResetLayout}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            Reset Layout
          </button>
          <button
            onClick={() => setExpandedCanvas((v) => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs cursor-pointer"
          >
            {expandedCanvas ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-cyan-400" />
                Compact View
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
                Expand View
              </>
            )}
          </button>
        </div>
      </div>

      <div
        className={`${
          expandedCanvas ? 'h-[760px]' : 'h-[600px]'
        } rounded-2xl border border-slate-800 bg-[#060b16] overflow-hidden shadow-2xl transition-all duration-300`}
      >
        <ReactFlow
          nodes={renderedNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          nodesDraggable={true}
          onNodesChange={onNodesChange}
          fitView
          fitViewOptions={{ padding: 0.14 }}
          minZoom={0.2}
          maxZoom={1.8}
          onNodeClick={(_, node) => {
            setSelectedEdgeId(null)
            setSelectedNodeId(node.id)
          }}
          onEdgeClick={(_, edge) => {
            setSelectedEdgeId(edge.id)
          }}
        >
          <Background color="#1e293b" gap={24} size={1} />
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
                  Incoming Connections ({selectedNode.incoming.length})
                </div>
                <ul className="text-slate-300 space-y-0.5">
                  {selectedNode.incoming.map((inc) => (
                    <li key={inc}>← {inc}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-400 uppercase tracking-wider mb-1">
                  Outgoing Connections ({selectedNode.outgoing.length})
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
