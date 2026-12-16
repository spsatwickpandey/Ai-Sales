import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FlaskConical,
  Gauge,
  HelpCircle,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react'
import {
  EDGE_CASE_AUDIT,
  INTERVIEW_QUESTIONS,
  PREDICT_EXERCISES,
  SECURITY_FINDINGS,
  TECH_ALTERNATIVES,
} from '../data/auditData'
import { ImprovementBanner } from '../components/ImprovementBanner'
import { CodeViewer } from '../components/CodeViewer'
import { UserProgress } from '../types/learning'

interface ModuleProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

export const EdgeCasesModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [expandedId, setExpandedId] = useState<number>(19)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return EDGE_CASE_AUDIT.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (!q) return true
      return (
        item.scenario.toLowerCase().includes(q) ||
        item.filePath.toLowerCase().includes(q) ||
        item.functionName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [search, statusFilter])

  const counts = useMemo(
    () => ({
      handled: EDGE_CASE_AUDIT.filter((e) => e.status === 'Handled').length,
      partial: EDGE_CASE_AUDIT.filter((e) => e.status === 'Partially Handled').length,
      unhandled: EDGE_CASE_AUDIT.filter((e) => e.status === 'Unhandled').length,
    }),
    []
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
          <div className="text-xs text-emerald-300 font-semibold">Handled</div>
          <div className="text-2xl font-bold text-white mt-1">{counts.handled} / 28</div>
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4">
          <div className="text-xs text-amber-300 font-semibold">Partially Handled</div>
          <div className="text-2xl font-bold text-white mt-1">{counts.partial} / 28</div>
        </div>
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
          <div className="text-xs text-rose-300 font-semibold">Unhandled</div>
          <div className="text-2xl font-bold text-white mt-1">{counts.unhandled} / 28</div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">28-Scenario Verified Edge-Case Matrix</h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search scenario, file..."
                className="pl-9 pr-3 py-1.5 rounded-lg bg-[#070d1a] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#070d1a] border border-slate-700 text-xs text-slate-200"
            >
              <option value="All">Status: All (28)</option>
              <option value="Handled">Handled</option>
              <option value="Partially Handled">Partially Handled</option>
              <option value="Unhandled">Unhandled</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          {filtered.map((ec) => {
            const isOpen = expandedId === ec.id
            const badgeCls =
              ec.status === 'Handled'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : ec.status === 'Partially Handled'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'

            return (
              <div
                key={ec.id}
                className="rounded-xl border border-slate-800 bg-[#070d1a] overflow-hidden"
              >
                <button
                  onClick={() => setExpandedId(isOpen ? -1 : ec.id)}
                  className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-slate-900/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-500 w-6">#{ec.id}</span>
                    <span className="text-sm font-semibold text-white">{ec.scenario}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {ec.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-cyan-400 hidden md:inline">
                      {ec.filePath}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeCls}`}>
                      {ec.status}
                    </span>
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-cyan-300">
                        {ec.filePath} :: {ec.functionName} (L{ec.lineRange[0]}–{ec.lineRange[1]})
                      </span>
                      <button
                        onClick={() => onOpenFile(ec.filePath, ec.lineRange)}
                        className="font-mono text-cyan-400 underline cursor-pointer"
                      >
                        Open Actual Source →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="rounded-lg bg-slate-900/70 p-3 space-y-1.5">
                        <div><strong className="text-slate-200">How it occurs:</strong> {ec.howItOccurs}</div>
                        <div><strong className="text-slate-200">Current implementation:</strong> {ec.currentImplementation}</div>
                      </div>
                      <div className="rounded-lg bg-slate-900/70 p-3 space-y-1.5">
                        <div><strong className="text-cyan-300">Runtime behavior:</strong> {ec.runtimeBehavior}</div>
                        <div><strong className="text-rose-300">Consequences:</strong> {ec.consequences}</div>
                      </div>
                    </div>
                    <ImprovementBanner>
                      <p className="mb-2">{ec.recommendedImprovement}</p>
                      <pre className="rounded-lg bg-[#050912] border border-amber-500/30 p-3 font-mono text-[11px] text-amber-100 overflow-x-auto">
                        {ec.recommendedCode}
                      </pre>
                    </ImprovementBanner>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export const SecurityModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [sevFilter, setSevFilter] = useState<string>('All')

  const filtered = useMemo(
    () =>
      SECURITY_FINDINGS.filter((f) => sevFilter === 'All' || f.severity === sevFilter),
    [sevFilter]
  )

  const sevStyle = (sev: string) => {
    if (sev === 'Critical' || sev === 'High') return 'bg-rose-500/15 text-rose-300 border-rose-500/40'
    if (sev === 'Medium') return 'bg-amber-500/15 text-amber-300 border-amber-500/40'
    if (sev === 'Low') return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
    return 'bg-slate-800 text-slate-300 border-slate-700'
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            Application Security Audit (Non-Destructive Code Review)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'High', 'Medium', 'Low', 'Informational'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSevFilter(sev)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  sevFilter === sev
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#070d1a] border-slate-800 text-slate-400'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {filtered.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border border-slate-800 bg-[#070d1a] p-5 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded font-bold border ${sevStyle(f.severity)}`}>
                    {f.severity.toUpperCase()}
                  </span>
                  <span className="font-mono text-slate-400">{f.id}</span>
                  <span className="text-sm font-bold text-white">{f.title}</span>
                </div>
                <button
                  onClick={() => onOpenFile(f.filePath, f.lineRange)}
                  className="font-mono text-cyan-400 hover:underline cursor-pointer"
                >
                  {f.filePath}:L{f.lineRange[0]}–{f.lineRange[1]}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-900/70 p-3 space-y-1.5">
                  <div><strong className="text-rose-300">Attack Scenario:</strong> {f.attackScenario}</div>
                  <div><strong className="text-slate-200">Why Vulnerability Exists:</strong> {f.whyExists}</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-3 space-y-1.5">
                  <div><strong className="text-amber-300">Harmless Example:</strong> <code className="text-amber-100">{f.harmlessExample}</code></div>
                  <div><strong className="text-emerald-300">How to Test:</strong> {f.howToTest}</div>
                </div>
              </div>

              <ImprovementBanner title="RECOMMENDED IMPROVEMENT — NOT CURRENTLY IMPLEMENTED">
                <p className="mb-2">{f.mitigation}</p>
                <pre className="rounded-lg bg-[#050912] border border-amber-500/30 p-3 font-mono text-[11px] text-amber-100 overflow-x-auto">
                  {f.recommendedCode}
                </pre>
              </ImprovementBanner>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const TestingModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const suites = [
    { file: 'tests/test_agents.py', count: 5, focus: 'Supervisor routing, multi-agent report chaining, 3 prompt injections, out-of-scope', mocks: 'RoutingTestLLM + DeterministicTestEmbeddings' },
    { file: 'tests/test_api.py', count: 5, focus: '/health, /docs, 401 auth checks, /sales/summary, /ask, /conversations CRUD, /report lifecycle', mocks: 'FastAPI TestClient + ScriptedTestLLM' },
    { file: 'tests/test_database.py', count: 5, focus: 'Row counts (>=50k orders), >=12-month span, item math, Indian dataset, 5 repository queries', mocks: 'Real sales.db SQLite' },
    { file: 'tests/test_frontend.py', count: 2, focus: 'Offline alert + full 4-page AppTest flow (chat, dashboard, report draft & approve, settings)', mocks: 'streamlit.testing.v1.AppTest + patched requests' },
    { file: 'tests/test_memory.py', count: 2, focus: 'Conversation thread isolation & deletion + multi-turn LangGraph SqliteSaver persistence', mocks: 'ContextCheckLLM' },
    { file: 'tests/test_rag.py', count: 5, focus: '5 PDF generation, 10 PyMuPDF pages, splitter bounds, SHA-256 skip re-embed, CapgeminiEmbedding proxy', mocks: 'DeterministicTestEmbeddings + MagicMock OpenAI' },
    { file: 'tests/test_reports.py', count: 1, focus: 'Report save, Markdown/PDF export, PyMuPDF PDF text check, status approval update', mocks: 'Real ConversationStore + ReportLab' },
    { file: 'tests/test_sql_safety.py', count: 20, focus: '15 unsafe SQL injections rejected, valid LIMIT enforcement, real SQLite aggregate, FinancialCalculator', mocks: 'Real sales.db read-only' },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-500/30 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
            <FlaskConical className="w-4 h-4" />
            Observed Test Run: `.venv/bin/pytest -v` → 45 Passed, 0 Failed (5.42s)
          </div>
          <span className="text-xs text-amber-300 font-mono">
            Note: Agent/API/UI LLM calls use deterministic scripted test doubles
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0d1629] text-slate-300 border-b border-slate-800">
                <th className="p-3">Test File</th>
                <th className="p-3">Tests</th>
                <th className="p-3">What Is Verified</th>
                <th className="p-3">Test Doubles / Real Deps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {suites.map((s) => (
                <tr key={s.file} className="hover:bg-slate-900/40">
                  <td className="p-3 font-mono text-cyan-300">
                    <button onClick={() => onOpenFile(s.file)} className="hover:underline cursor-pointer">
                      {s.file}
                    </button>
                  </td>
                  <td className="p-3 font-mono font-bold text-emerald-300">{s.count}</td>
                  <td className="p-3 text-slate-300">{s.focus}</td>
                  <td className="p-3 text-slate-400">{s.mocks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ImprovementBanner title="RECOMMENDED IMPROVEMENT — MISSING RAG & LLM-AS-A-JUDGE EVALUATION">
          <p className="mb-2">
            No live LLM-as-a-Judge, RAG retrieval precision@k / MRR, faithfulness, or hallucination
            benchmark currently exists in <code>tests/</code>. All 45 tests mock LLM and embedding
            responses for offline determinism. To evaluate real quality:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Retrieval Relevance:</strong> Golden QA set mapping 20 policy questions → expected (PDF, page) pairs; measure Recall@4.</li>
            <li><strong>Faithfulness & Groundedness:</strong> LLM-as-a-Judge scoring 1–5 whether every numeric claim came from SQL rows and every policy claim came from retrieved chunks.</li>
            <li><strong>SQL Security Fuzzing:</strong> Test comma-joins, quoted identifiers, CTE shadowing, and unicode whitespace against <code>sql_tool.py</code>.</li>
          </ul>
        </ImprovementBanner>
      </div>

      <CodeViewer filePath="tests/test_agents.py" startLine={1} endLine={145} onOpenFullFile={onOpenFile} />
    </div>
  )
}

export const PerformanceModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Gauge className="w-4 h-4" />
          Observed Runtime Bottlenecks in Current Codebase
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {[
            {
              title: '1. Reloading FAISS Index & Embedding Client on Every Search',
              file: 'app/tools/document_search_tool.py:22',
              desc: 'Every call to search_company_documents() instantiates a fresh PolicyDocumentRetriever(), which calls FAISS.load_local() from disk and initializes a new OpenAI client.',
              fix: 'Cache the loaded FAISS vector store & CapgeminiEmbedding instance in memory (invalidate only when manifest.json changes).',
            },
            {
              title: '2. Sequential Chunk-by-Chunk Embedding Loop',
              file: 'app/rag/embeddings.py:55-64',
              desc: 'embed_documents() loops over chunks making 1 synchronous HTTP call per chunk (required by Titan v2 proxy). Large PDFs scale linearly in latency.',
              fix: 'Use bounded ThreadPoolExecutor(max_workers=4) with retry/backoff if gateway permits concurrent requests.',
            },
            {
              title: '3. Sequential Multi-Agent Execution (Up to 5 LLM Calls)',
              file: 'app/agents/supervisor.py:241-279',
              desc: 'A multi_agent_report turn makes sequential calls: (optional) Supervisor LLM -> (optional) context resolve -> SQL gen -> SQL explain -> Doc Researcher LLM -> Report Writer LLM.',
              fix: 'Run DataAnalyst and DocumentResearcher in parallel once standalone_question is resolved, and stream ReportWriter tokens via SSE.',
            },
            {
              title: '4. Synchronous SQLite Writes Across FastAPI Threadpool',
              file: 'app/memory/checkpointer.py:35',
              desc: 'Shared sqlite3 connection without WAL mode can contend under concurrent /ask requests.',
              fix: 'Enable PRAGMA journal_mode=WAL or migrate to PostgreSQL + AsyncPostgresSaver.',
            },
          ].map((b) => (
            <div key={b.title} className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2">
              <div className="font-bold text-white">{b.title}</div>
              <button
                onClick={() => onOpenFile(b.file.split(':')[0])}
                className="font-mono text-[11px] text-cyan-400 hover:underline cursor-pointer"
              >
                {b.file}
              </button>
              <p className="text-slate-300">{b.desc}</p>
              <p className="text-amber-300"><strong>Optimization:</strong> {b.fix}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Technology Trade-offs Matrix */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">
          Architectural Decisions & Alternative Technologies Trade-Off Matrix
        </h2>
        <div className="space-y-4">
          {TECH_ALTERNATIVES.map((alt) => (
            <div key={alt.id} className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{alt.topic}</span>
                <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono">
                  Current: {alt.currentChoice}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1 text-slate-300">
                  <div><strong className="text-slate-200">Problem Solved:</strong> {alt.problemSolved}</div>
                  <div><strong className="text-emerald-300">Why Suitable Here:</strong> {alt.whySuitable}</div>
                  <div><strong className="text-amber-300">Weaknesses:</strong> {alt.weaknesses.join('; ')}</div>
                </div>
                <div className="space-y-1 text-slate-300">
                  <div><strong className="text-cyan-300">Alternatives:</strong> {alt.alternatives.join(', ')}</div>
                  <div><strong className="text-slate-200">When Another Option Is Better:</strong> {alt.whenOtherBetter}</div>
                  <div><strong className="text-indigo-300">Migration Effort:</strong> {alt.migrationEffort}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface InterviewModuleProps extends ModuleProps {
  progress: UserProgress
  onAnswerPredict: (id: string, idx: number) => void
  onResetProgress: () => void
}

export const InterviewModule: React.FC<InterviewModuleProps> = ({
  onOpenFile,
  progress,
  onAnswerPredict,
  onResetProgress,
}) => {
  const [levelFilter, setLevelFilter] = useState<string>('All')
  const [openQ, setOpenQ] = useState<string>('int-1')

  const filteredQs = useMemo(
    () =>
      INTERVIEW_QUESTIONS.filter(
        (q) => levelFilter === 'All' || q.level === levelFilter
      ),
    [levelFilter]
  )

  const quizScore = useMemo(() => {
    const total = Object.keys(progress.predictAnswers).length
    const correct = PREDICT_EXERCISES.filter(
      (ex) => progress.predictAnswers[ex.id] === ex.correctIndex
    ).length
    return { total, correct, max: PREDICT_EXERCISES.length }
  }, [progress.predictAnswers])

  return (
    <div className="space-y-8">
      {/* Mastery Tracker Summary */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#0b1324] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Award className="w-8 h-8 text-cyan-400" />
          <div>
            <h2 className="text-lg font-bold text-white">Learning Progress & Knowledge Tracker</h2>
            <p className="text-xs text-slate-300">
              Completed Chapters: <strong className="text-emerald-300">{progress.completedChapters.length} / 21</strong>{' '}
              • Topics Marked for Revision: <strong className="text-amber-300">{progress.revisionTopics.length}</strong>{' '}
              • Execution Lab Score: <strong className="text-cyan-300">{quizScore.correct} / {quizScore.max}</strong>
            </p>
          </div>
        </div>
        <button
          onClick={onResetProgress}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
        >
          Reset Saved Progress
        </button>
      </div>

      {/* Predict-the-Execution Interactive Exercises */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-5">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <HelpCircle className="w-4 h-4" />
          Predict-the-Execution Interactive Debugging Lab
        </div>
        <div className="space-y-6">
          {PREDICT_EXERCISES.map((ex, idx) => {
            const chosen = progress.predictAnswers[ex.id]
            const answered = chosen !== undefined
            const correct = chosen === ex.correctIndex
            return (
              <div key={ex.id} className="rounded-xl border border-slate-800 bg-[#070d1a] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-white text-sm">
                    Challenge {idx + 1}: {ex.title}
                  </div>
                  <button
                    onClick={() => onOpenFile(ex.filePath, ex.lineRange)}
                    className="font-mono text-xs text-cyan-400 hover:underline cursor-pointer"
                  >
                    {ex.filePath}:L{ex.lineRange[0]}–{ex.lineRange[1]}
                  </button>
                </div>
                <p className="text-xs text-slate-300 bg-slate-900/70 rounded-lg p-3 border border-slate-800">
                  {ex.scenarioPrompt}
                </p>
                <CodeViewer
                  filePath={ex.filePath}
                  startLine={ex.lineRange[0]}
                  endLine={ex.lineRange[1]}
                  highlightLines={ex.lineRange}
                  maxHeight="220px"
                  onOpenFullFile={onOpenFile}
                />
                <p className="text-xs md:text-sm font-semibold text-cyan-200">{ex.question}</p>
                <div className="space-y-2">
                  {ex.options.map((opt, optIdx) => {
                    const isSel = chosen === optIdx
                    const isRight = optIdx === ex.correctIndex
                    let cls = 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-cyan-500/40'
                    if (answered) {
                      if (isRight) cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
                      else if (isSel) cls = 'border-rose-500/60 bg-rose-500/10 text-rose-200'
                      else cls = 'border-slate-800/50 bg-slate-900/20 text-slate-500'
                    }
                    return (
                      <button
                        key={optIdx}
                        onClick={() => onAnswerPredict(ex.id, optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {answered && isSel && !isRight && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                      </button>
                    )
                  })}
                </div>
                {answered && (
                  <div
                    className={`p-3 rounded-lg text-xs border ${
                      correct
                        ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                        : 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                    }`}
                  >
                    <strong>{correct ? 'Spot on!' : 'Review the execution path:'}</strong>{' '}
                    {ex.explanation}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 4-Level Engineering Interview Bank */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            4-Level Project-Specific Interview Questions
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#070d1a] border border-slate-700 text-xs text-slate-200"
          >
            <option value="All">All Levels</option>
            <option value="Level 1: Basic">Level 1: Basic</option>
            <option value="Level 2: Intermediate">Level 2: Intermediate</option>
            <option value="Level 3: Advanced">Level 3: Advanced</option>
            <option value="Level 4: Implementation">Level 4: Implementation</option>
          </select>
        </div>

        <div className="space-y-3">
          {filteredQs.map((iq) => {
            const isOpen = openQ === iq.id
            return (
              <div key={iq.id} className="rounded-xl border border-slate-800 bg-[#070d1a] overflow-hidden">
                <button
                  onClick={() => setOpenQ(isOpen ? '' : iq.id)}
                  className="w-full px-4 py-3 text-left flex flex-wrap items-center justify-between gap-2 hover:bg-slate-900/60 cursor-pointer"
                >
                  <span className="text-xs md:text-sm font-semibold text-white">{iq.question}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 shrink-0">
                    {iq.level}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-2 leading-relaxed">
                    <p>{iq.answer}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {iq.fileRefs.map((ref) => (
                        <button
                          key={ref}
                          onClick={() => onOpenFile(ref.split(':')[0])}
                          className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300 hover:underline cursor-pointer"
                        >
                          {ref}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
