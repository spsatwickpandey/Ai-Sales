import React, { useMemo, useState } from 'react'
import { Search, AlertTriangle, CheckCircle2, Layers, Terminal, FileCode2 } from 'lucide-react'
import { DEAD_AND_DISCONNECTED_CODE, FILE_INVENTORY } from '../data/inventoryData'
import { CodeViewer } from '../components/CodeViewer'

interface OverviewChapterProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

export const OverviewChapter: React.FC<OverviewChapterProps> = ({ onOpenFile }) => {
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('All')
  const [selectedFile, setSelectedFile] = useState<string>('run_backend.py')

  const stages = useMemo(
    () => ['All', ...Array.from(new Set(FILE_INVENTORY.map((f) => f.executionStage)))],
    []
  )

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase()
    return FILE_INVENTORY.filter((item) => {
      if (stageFilter !== 'All' && item.executionStage !== stageFilter) return false
      if (!q) return true
      return (
        item.filePath.toLowerCase().includes(q) ||
        item.purpose.toLowerCase().includes(q) ||
        item.classes.some((c) => c.toLowerCase().includes(q)) ||
        item.functions.some((fn) => fn.toLowerCase().includes(q))
      )
    })
  }, [search, stageFilter])

  return (
    <div className="space-y-8">
      {/* Verified System Snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Source & Test Files', value: '52 files', sub: 'Inspected verbatim' },
          { label: 'SQLite Sales Rows', value: '50,000 orders', sub: '6 sales + 3 memory tables' },
          { label: 'Policy PDFs (RAG)', value: '5 PDFs (10 pp)', sub: 'Generated via ReportLab' },
          { label: 'Pytest Suite', value: '45 / 45 Passed', sub: 'Observed in 5.42s (mocked LLM)' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-800 bg-[#0b1324] p-4"
          >
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              {stat.label}
            </div>
            <div className="text-xl font-bold text-cyan-300 mt-1">{stat.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Actual Architecture Summary */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider mb-3">
          <Terminal className="w-4 h-4" />
          How the Application Actually Boots & Connects
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
            <div className="font-semibold text-white">1. Backend Process (`python run_backend.py`)</div>
            <p className="text-xs leading-relaxed text-slate-300">
              Starts Uvicorn serving <code className="text-cyan-300">app.api.main:app</code> on{' '}
              <code className="text-cyan-300">127.0.0.1:8000</code>. On startup,{' '}
              <code className="text-cyan-300">lifespan()</code> runs{' '}
              <code className="text-cyan-300">initialize_application_data()</code>: creates tables in{' '}
              <code>data/database/sales.db</code>, seeds 50,000 synthetic Indian sales orders (if empty),
              generates 5 ReportLab policy PDFs in <code>data/documents/</code>, and indexes them into
              FAISS if <code>OPENAI_API_KEY</code> is valid.
            </p>
            <button
              onClick={() => onOpenFile('run_backend.py')}
              className="text-xs font-mono text-cyan-400 hover:underline cursor-pointer"
            >
              View run_backend.py →
            </button>
          </div>
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
            <div className="font-semibold text-white">2. Frontend Process (`python run_frontend.py`)</div>
            <p className="text-xs leading-relaxed text-slate-300">
              Spawns Streamlit on <code className="text-cyan-300">localhost:8501</code> running{' '}
              <code className="text-cyan-300">frontend/streamlit_app.py</code>. It NEVER imports{' '}
              <code>app.*</code>, NEVER accesses SQLite, and NEVER holds <code>OPENAI_API_KEY</code>.
              Every chat query, dashboard load, or report action goes over HTTP via{' '}
              <code>requests</code> with the <code>X-API-Key</code> header.
            </p>
            <button
              onClick={() => onOpenFile('run_frontend.py')}
              className="text-xs font-mono text-cyan-400 hover:underline cursor-pointer"
            >
              View run_frontend.py →
            </button>
          </div>
        </div>
      </div>

      {/* Complete Project Inventory Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              Complete Project Inventory ({filteredFiles.length} / {FILE_INVENTORY.length} modules)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search file, class, function..."
                className="pl-9 pr-3 py-1.5 rounded-lg bg-[#070d1a] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#070d1a] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              {stages.map((st) => (
                <option key={st} value={st}>
                  Stage: {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0d1629] text-slate-300 border-b border-slate-800">
                <th className="p-3 font-semibold">File Path</th>
                <th className="p-3 font-semibold">Stage & Status</th>
                <th className="p-3 font-semibold">Purpose</th>
                <th className="p-3 font-semibold">Classes & Key Functions</th>
                <th className="p-3 font-semibold">Callers → Callees</th>
                <th className="p-3 font-semibold">Security Relevance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredFiles.map((item) => (
                <tr
                  key={item.filePath}
                  className="hover:bg-slate-900/60 transition align-top"
                >
                  <td className="p-3 font-mono text-cyan-300 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setSelectedFile(item.filePath)
                        onOpenFile(item.filePath)
                      }}
                      className="inline-flex items-center gap-1.5 hover:underline text-left cursor-pointer"
                    >
                      <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      {item.filePath}
                    </button>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <div className="text-slate-200 font-medium">{item.executionStage}</div>
                    <span
                      className={`mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                        item.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : item.status === 'Partially Unused'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-blue-500/15 text-blue-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3 text-slate-300 min-w-[220px]">
                    {item.purpose}
                    {item.notes && (
                      <div className="mt-1 text-[11px] text-amber-300/90">{item.notes}</div>
                    )}
                  </td>
                  <td className="p-3 text-slate-300 min-w-[170px] font-mono text-[11px]">
                    {item.classes.length > 0 && (
                      <div className="text-cyan-200">C: {item.classes.join(', ')}</div>
                    )}
                    {item.functions.length > 0 && (
                      <div className="text-slate-400 mt-0.5">
                        F: {item.functions.slice(0, 5).join(', ')}
                        {item.functions.length > 5 ? ` (+${item.functions.length - 5})` : ''}
                      </div>
                    )}
                    {item.classes.length === 0 && item.functions.length === 0 && '—'}
                  </td>
                  <td className="p-3 text-slate-300 min-w-[190px] text-[11px]">
                    <div>
                      <span className="text-slate-500">From:</span>{' '}
                      {item.callers.join(', ') || '—'}
                    </div>
                    <div className="mt-1">
                      <span className="text-slate-500">To:</span>{' '}
                      {item.callees.join(', ') || '—'}
                    </div>
                  </td>
                  <td className="p-3 text-slate-300 min-w-[200px] text-[11px]">
                    {item.securityRelevance}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dead / Unused / Disconnected Code Audit */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#0b1324] p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">
            Unused Code, Duplicates & Disconnected Functionality Audit
          </h2>
        </div>
        <p className="text-xs md:text-sm text-slate-300 mb-4">
          Per strict reverse-engineering verification, these symbols exist in the repository but are{' '}
          <strong className="text-amber-300">not connected</strong> to the live runtime execution path
          (or exhibit a subtle limitation):
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEAD_AND_DISCONNECTED_CODE.map((dead) => (
            <div
              key={dead.symbol}
              className="rounded-xl border border-slate-800 bg-[#070d1a] p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {dead.kind}
                  </span>
                  <button
                    onClick={() => onOpenFile(dead.filePath, dead.lineRange)}
                    className="font-mono text-[11px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    {dead.filePath}:L{dead.lineRange[0]}–{dead.lineRange[1]}
                  </button>
                </div>
                <div className="font-mono text-xs font-semibold text-white mb-1">{dead.symbol}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{dead.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                <strong className="text-slate-300">Impact:</strong> {dead.impact}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disk State Check */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1324] p-5">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm mb-2">
          <CheckCircle2 className="w-4 h-4" />
          Observed Local Workspace State (data/)
        </div>
        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-5">
          <li>
            <code>data/database/sales.db</code> exists (~10.3 MB) with 50,000 orders seeded.
          </li>
          <li>
            <code>data/database/checkpoints.db</code> is created lazily when{' '}
            <code>get_sqlite_checkpointer()</code> runs (currently not created until first graph call or test).
          </li>
          <li>
            <code>data/documents/</code> holds all 5 generated PDFs (<code>Discount_Policy.pdf</code>,{' '}
            <code>KPI_Definitions.pdf</code>, <code>Regional_Sales_Targets.pdf</code>,{' '}
            <code>Return_Policy.pdf</code>, <code>Sales_Guidelines.pdf</code>).
          </li>
          <li>
            <code>data/vector_store/</code> currently contains only <code>.gitkeep</code> until FastAPI boots
            with a valid <code>OPENAI_API_KEY</code> (tests index into isolated <code>tmp_path</code> directories).
          </li>
        </ul>
      </div>

      {/* Quick Inline File Preview */}
      <CodeViewer
        filePath={selectedFile}
        title={`Selected File Preview: ${selectedFile}`}
        maxHeight="340px"
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}
