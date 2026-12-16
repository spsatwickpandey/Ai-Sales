import React, { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, FolderTree, Box, ArrowRight, Database } from 'lucide-react'
import { CALL_HIERARCHY_TREE, CallTreeNode, CLASS_SPECS } from '../data/codeExplorerData'
import { AGENT_STATE_KEYS } from '../data/deepDivesData'
import { CodeViewer } from '../components/CodeViewer'

interface ModuleProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

const KIND_BADGE: Record<CallTreeNode['kind'], string> = {
  Endpoint: 'bg-blue-500/20 text-blue-300',
  Service: 'bg-indigo-500/20 text-indigo-300',
  Graph: 'bg-cyan-500/20 text-cyan-300',
  Agent: 'bg-emerald-500/20 text-emerald-300',
  Tool: 'bg-amber-500/20 text-amber-300',
  Store: 'bg-purple-500/20 text-purple-300',
  LLM: 'bg-pink-500/20 text-pink-300',
}

const TreeItem: React.FC<{
  node: CallTreeNode
  depth: number
  onSelect: (node: CallTreeNode) => void
  selectedId: string
}> = ({ node, depth, onSelect, selectedId }) => {
  const [expanded, setExpanded] = useState(depth < 2)
  const hasChildren = Boolean(node.children && node.children.length > 0)

  return (
    <div>
      <div
        onClick={() => onSelect(node)}
        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer text-xs transition ${
          selectedId === node.id
            ? 'bg-cyan-500/20 border border-cyan-400/50 text-white'
            : 'hover:bg-slate-900/80 text-slate-300'
        }`}
        style={{ paddingLeft: `${depth * 18 + 10}px` }}
      >
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setExpanded((v) => !v)
            }}
            className="text-slate-400 hover:text-white"
          >
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span className="w-3.5" />
        )}
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${KIND_BADGE[node.kind]}`}>
          {node.kind}
        </span>
        <span className="font-mono truncate">{node.label}</span>
        {node.note && <span className="text-[10px] text-slate-500 hidden sm:inline">({node.note})</span>}
      </div>
      {hasChildren && expanded && (
        <div>
          {node.children!.map((child) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              onSelect={onSelect}
              selectedId={selectedId}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export const CodeExplorerModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [selectedClassId, setSelectedClassId] = useState(CLASS_SPECS[0].id)
  const [search, setSearch] = useState('')
  const [selectedTreeNode, setSelectedTreeNode] = useState<CallTreeNode>(CALL_HIERARCHY_TREE[0])

  const filteredClasses = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return CLASS_SPECS
    return CLASS_SPECS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.filePath.toLowerCase().includes(q) ||
        c.methods.some((m) => m.name.toLowerCase().includes(q))
    )
  }, [search])

  const activeClass = useMemo(
    () => CLASS_SPECS.find((c) => c.id === selectedClassId) || CLASS_SPECS[0],
    [selectedClassId]
  )

  return (
    <div className="space-y-8">
      {/* Interactive Call Hierarchy Tree */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <FolderTree className="w-4 h-4" />
          Actual Call Hierarchy Tree (Click any function to view its source)
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 rounded-xl bg-[#070d1a] border border-slate-800 p-3 max-h-[420px] overflow-y-auto space-y-1">
            {CALL_HIERARCHY_TREE.map((root) => (
              <TreeItem
                key={root.id}
                node={root}
                depth={0}
                onSelect={setSelectedTreeNode}
                selectedId={selectedTreeNode.id}
              />
            ))}
          </div>
          <div className="lg:col-span-6">
            <CodeViewer
              filePath={selectedTreeNode.filePath}
              startLine={selectedTreeNode.lineRange[0]}
              endLine={Math.min(selectedTreeNode.lineRange[1], selectedTreeNode.lineRange[0] + 55)}
              highlightLines={selectedTreeNode.lineRange}
              title={`${selectedTreeNode.label} — ${selectedTreeNode.filePath}`}
              maxHeight="420px"
              onOpenFullFile={onOpenFile}
            />
          </div>
        </div>
      </div>

      {/* Class-by-Class & Constructor & Function Explorer */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
            <Box className="w-4 h-4" />
            Class, `__init__` Constructor & Method Explorer
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter classes or methods..."
            className="px-3 py-1.5 rounded-lg bg-[#070d1a] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredClasses.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition cursor-pointer ${
                activeClass.id === cls.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold'
                  : 'bg-[#070d1a] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cls.name}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-white font-mono">{activeClass.name}</h3>
              <div className="text-xs font-mono text-cyan-400">
                {activeClass.filePath}:L{activeClass.lineRange[0]}–{activeClass.lineRange[1]}
              </div>
            </div>
            <button
              onClick={() => onOpenFile(activeClass.filePath, activeClass.lineRange)}
              className="px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-semibold hover:bg-cyan-500/25 cursor-pointer"
            >
              Inspect Full File
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-3 space-y-1.5">
              <div><strong className="text-cyan-300">Why needed:</strong> {activeClass.whyNeeded}</div>
              <div><strong className="text-cyan-300">Responsibility:</strong> {activeClass.responsibility}</div>
              <div><strong className="text-cyan-300">Lifecycle:</strong> {activeClass.lifecycle}</div>
            </div>
            <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-3 space-y-1.5">
              <div><strong className="text-emerald-300">Instantiated where:</strong> {activeClass.instantiatedWhere}</div>
              <div><strong className="text-emerald-300">Stored where:</strong> {activeClass.storedWhere}</div>
              <div><strong className="text-emerald-300">Used by:</strong> {activeClass.usedBy.join(', ')}</div>
            </div>
          </div>

          {activeClass.initExplanation && (
            <div className="rounded-lg bg-indigo-950/20 border border-indigo-500/30 p-4 space-y-2 text-xs">
              <div className="font-bold text-indigo-300 font-mono">
                __init__ Constructor (L{activeClass.initExplanation.lineRange[0]}–{activeClass.initExplanation.lineRange[1]})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <div className="text-slate-400 font-semibold mb-1">Parameters:</div>
                  {activeClass.initExplanation.params.map((p) => (
                    <div key={p.name} className="mb-1">
                      <code className="text-cyan-300">{p.name}: {p.type}</code>
                      {p.defaultVal && <span className="text-slate-500"> = {p.defaultVal}</span>} —{' '}
                      <span className="text-slate-300">{p.purpose}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-slate-400 font-semibold mb-1">Instance Variables (`self.*`):</div>
                  {activeClass.initExplanation.instanceVars.map((iv) => (
                    <div key={iv.name} className="mb-1">
                      <code className="text-emerald-300">{iv.name}</code> —{' '}
                      <span className="text-slate-300">{iv.purpose}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-slate-400 italic">{activeClass.initExplanation.notes}</div>
            </div>
          )}

          {/* Methods */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Methods ({activeClass.methods.length})
            </div>
            {activeClass.methods.map((m) => (
              <div key={m.name} className="rounded-lg bg-slate-900/60 border border-slate-800 p-3.5 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="text-cyan-300 font-bold">{m.signature}</code>
                  <button
                    onClick={() => onOpenFile(activeClass.filePath, m.lineRange)}
                    className="font-mono text-[11px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    L{m.lineRange[0]}–{m.lineRange[1]}
                  </button>
                </div>
                <p className="text-slate-300">{m.purpose}</p>
                <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                  <span><strong>Returns:</strong> {m.returns}</span>
                  <span><strong>Callers:</strong> {m.callers.join(', ')}</span>
                  <span><strong>Side Effects:</strong> {m.sideEffects}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export const StateDataFlowModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Database className="w-4 h-4" />
          End-to-End Data Shape Transformation Pipeline
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {[
            'AskRequest (Pydantic)',
            'AgentState (TypedDict)',
            'SQLQueryResult / RetrievedChunk (@dataclass)',
            'AskResponse (Pydantic)',
            'Message.metadata_json (SQLite)',
          ].map((stage, i, arr) => (
            <React.Fragment key={stage}>
              <span className="px-3 py-2 rounded-lg bg-[#070d1a] border border-cyan-500/30 text-cyan-200">
                {stage}
              </span>
              {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Complete `AgentState` Field Lineage</h3>
          <button
            onClick={() => onOpenFile('app/agents/state.py')}
            className="font-mono text-xs text-cyan-400 hover:underline cursor-pointer"
          >
            app/agents/state.py
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0d1629] text-slate-300 border-b border-slate-800">
                <th className="p-2.5">Key</th>
                <th className="p-2.5">Python Type</th>
                <th className="p-2.5">Writers</th>
                <th className="p-2.5">Readers</th>
                <th className="p-2.5">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {AGENT_STATE_KEYS.map((k) => (
                <tr key={k.key} className="hover:bg-slate-900/40">
                  <td className="p-2.5 font-mono text-cyan-300 font-bold">{k.key}</td>
                  <td className="p-2.5 font-mono text-[11px] text-slate-300">{k.type}</td>
                  <td className="p-2.5 text-[11px] text-emerald-300">{k.writtenBy.join(', ')}</td>
                  <td className="p-2.5 text-[11px] text-amber-200">{k.readBy.join(', ')}</td>
                  <td className="p-2.5 text-slate-300">{k.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CodeViewer filePath="app/schemas/chat.py" startLine={1} endLine={70} onOpenFullFile={onOpenFile} />
    </div>
  )
}
