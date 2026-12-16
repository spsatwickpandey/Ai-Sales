import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Calculator, Database, FileSearch, Sparkles } from 'lucide-react'
import { CodeViewer } from '../components/CodeViewer'
import { RAG_EDGE_CASES } from '../data/deepDivesData'

interface ModuleProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

export const RagModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [pipeline, setPipeline] = useState<'ingestion' | 'retrieval'>('ingestion')
  const [activeStage, setActiveStage] = useState(0)

  const ingestionStages = [
    { name: 'Policy PDF Generation', file: 'app/rag/policy_generator.py', lines: [144, 333] as [number, number], detail: 'Creates 5 multi-page Indian corporate PDFs via ReportLab (KPI_Definitions, Discount_Policy, Return_Policy, Regional_Sales_Targets, Sales_Guidelines).' },
    { name: 'SHA-256 Manifest Check', file: 'app/rag/ingestion.py', lines: [47, 82] as [number, number], detail: 'Hashes every *.pdf in data/documents/ and compares with data/vector_store/manifest.json. Skips re-embedding if unchanged; appends incrementally if only brand-new PDFs were added.' },
    { name: 'PyMuPDF Page Extraction', file: 'app/rag/pdf_loader.py', lines: [29, 64] as [number, number], detail: 'Opens each PDF with pymupdf.open(), calls page.get_text("text"), cleans whitespace, and builds LangChain Documents with {document, source, page} (1-based).' },
    { name: 'Chunking (800 / 120)', file: 'app/rag/text_splitter.py', lines: [23, 45] as [number, number], detail: 'RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=120) splits pages while preserving source & page metadata on every chunk.' },
    { name: 'Sequential Embedding', file: 'app/rag/embeddings.py', lines: [55, 64] as [number, number], detail: 'CapgeminiEmbedding loops over chunks one-by-one calling OpenAI SDK embeddings.create(model="amazon.titan-embed-text-v2:0").' },
    { name: 'FAISS & Manifest Persist', file: 'app/rag/vector_store.py', lines: [66, 84] as [number, number], detail: 'FAISS.from_documents() builds IndexFlatL2 + docstore and saves index.faiss, index.pkl, and manifest.json to data/vector_store/.' },
  ]

  const retrievalStages = [
    { name: 'Tool Entry', file: 'app/tools/document_search_tool.py', lines: [14, 50] as [number, number], detail: 'DocumentResearcherAgent calls search_company_documents(query) (or DataAnalyst calls lookup_kpi_definition with top_k=3).' },
    { name: 'Index Check & Load', file: 'app/rag/retriever.py', lines: [52, 62] as [number, number], detail: 'PolicyDocumentRetriever checks index_exists() (auto-building if missing) and loads FAISS via load_existing_index(allow_dangerous_deserialization=True).' },
    { name: 'Query Embedding', file: 'app/rag/embeddings.py', lines: [66, 72] as [number, number], detail: 'CapgeminiEmbedding.embed_query(query) sends a single HTTPS request for amazon.titan-embed-text-v2:0.' },
    { name: 'FAISS L2 Search (Top-4)', file: 'app/rag/retriever.py', lines: [63, 66] as [number, number], detail: 'store.similarity_search_with_score(query, k=4) returns top-4 (Document, L2 distance) pairs.' },
    { name: 'Untrusted Context Sanitization', file: 'app/core/security.py', lines: [79, 91] as [number, number], detail: 'sanitize_retrieved_context() replaces lines matching _INJECTION_PATTERNS with [FILTERED_UNTRUSTED_INSTRUCTION] and wraps into RetrievedChunk.' },
    { name: 'Prompt & Citation Synthesis', file: 'app/agents/document_researcher.py', lines: [93, 121] as [number, number], detail: 'Selects KPI_EXPLANATION_PROMPT or DOCUMENT_QA_PROMPT, invokes GPT-5, and strips sources if NOT_FOUND_MESSAGE appears.' },
  ]

  const stages = pipeline === 'ingestion' ? ingestionStages : retrievalStages
  const current = stages[activeStage] || stages[0]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
            <FileSearch className="w-4 h-4" />
            Dual RAG Pipelines (Ingestion vs Retrieval)
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setPipeline('ingestion')
                setActiveStage(0)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                pipeline === 'ingestion'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-[#070d1a] border-slate-800 text-slate-400'
              }`}
            >
              1. Document Ingestion
            </button>
            <button
              onClick={() => {
                setPipeline('retrieval')
                setActiveStage(0)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                pipeline === 'retrieval'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-[#070d1a] border-slate-800 text-slate-400'
              }`}
            >
              2. Query Retrieval
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {stages.map((st, idx) => (
            <React.Fragment key={st.name}>
              <motion.button
                whileHover={{ scale: 1.03 }}
                onClick={() => setActiveStage(idx)}
                className={`px-3 py-2.5 rounded-xl border text-left min-w-[140px] shrink-0 transition cursor-pointer ${
                  activeStage === idx
                    ? 'bg-cyan-500/20 border-cyan-400 text-white'
                    : 'bg-[#070d1a] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-[10px] font-mono text-cyan-400">STEP {idx + 1}</div>
                <div className="text-xs font-bold mt-0.5">{st.name}</div>
              </motion.button>
              {idx < stages.length - 1 && <ArrowRight className="w-4 h-4 text-slate-600 shrink-0" />}
            </React.Fragment>
          ))}
        </div>

        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white text-sm">{current.name}</span>
            <button
              onClick={() => onOpenFile(current.file, current.lines)}
              className="font-mono text-cyan-400 hover:underline cursor-pointer"
            >
              {current.file}:L{current.lines[0]}–{current.lines[1]}
            </button>
          </div>
          <p className="text-slate-300 leading-relaxed">{current.detail}</p>
        </div>

        <CodeViewer
          filePath={current.file}
          startLine={current.lines[0]}
          endLine={current.lines[1]}
          highlightLines={current.lines}
          onOpenFullFile={onOpenFile}
        />
      </div>

      {/* RAG Edge Cases Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <h3 className="text-base font-bold text-white">RAG Edge-Case Audit ({RAG_EDGE_CASES.length} Scenarios)</h3>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0d1629] text-slate-300 border-b border-slate-800">
                <th className="p-3">Edge Case</th>
                <th className="p-3">Current Codebase Behavior</th>
                <th className="p-3 text-amber-300">Recommended Improvement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {RAG_EDGE_CASES.map((rc) => (
                <tr key={rc.caseName} className="hover:bg-slate-900/40 align-top">
                  <td className="p-3 font-semibold text-cyan-300 whitespace-nowrap">{rc.caseName}</td>
                  <td className="p-3 text-slate-300">{rc.current}</td>
                  <td className="p-3 text-amber-200/90">{rc.recommended}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export const EmbeddingsVectorModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [qVec, setQVec] = useState<[number, number, number]>([0.8, 0.5, 0.2])
  const [dVec, setDVec] = useState<[number, number, number]>([0.7, 0.6, 0.3])
  const [normalize, setNormalize] = useState(true)

  const metrics = useMemo(() => {
    const norm = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1
    const q = normalize ? qVec.map((x) => x / norm(qVec)) : qVec
    const d = normalize ? dVec.map((x) => x / norm(dVec)) : dVec
    const dot = q.reduce((s, x, i) => s + x * d[i], 0)
    const cos = dot / (norm(q) * norm(d))
    const l2Sq = q.reduce((s, x, i) => s + (x - d[i]) ** 2, 0)
    const l2 = Math.sqrt(l2Sq)
    return { q, d, dot, cos, l2Sq, l2 }
  }, [qVec, dVec, normalize])

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Calculator className="w-4 h-4" />
          Exact Similarity Metric Used in This Project
        </div>
        <div className="rounded-xl bg-amber-950/20 border border-amber-500/30 p-4 text-xs md:text-sm text-amber-100 leading-relaxed">
          <strong>Crucial Truth from Source Code:</strong> In <code>app/rag/vector_store.py:75</code>,
          the project calls <code>FAISS.from_documents(chunks, embed_model)</code> with default arguments.
          LangChain’s <code>FAISS</code> uses <code>faiss.IndexFlatL2</code> (<strong>Squared Euclidean L2 distance</strong>),
          NOT cosine similarity! Smaller <code>score</code> in <code>similarity_search_with_score()</code> means
          closer match. (Only if vectors are L2-normalized to unit length does{' '}
          <code>L2² = 2 − 2·cos(θ)</code> become monotonic with cosine similarity.)
        </div>

        {/* Interactive Vector Math Lab */}
        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Interactive Vector Similarity Lab</h3>
            <label className="flex items-center gap-2 text-xs text-cyan-300 cursor-pointer">
              <input
                type="checkbox"
                checked={normalize}
                onChange={(e) => setNormalize(e.target.checked)}
                className="accent-cyan-400"
              />
              L2-Normalize Vectors (Unit Sphere)
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="font-semibold text-cyan-300">Query Vector (3D toy slice)</div>
              {qVec.map((val, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="font-mono w-8 text-slate-400">q[{idx}]</span>
                  <input
                    type="range"
                    min={-1}
                    max={2}
                    step={0.1}
                    value={val}
                    onChange={(e) => {
                      const next = [...qVec] as [number, number, number]
                      next[idx] = parseFloat(e.target.value)
                      setQVec(next)
                    }}
                    className="flex-1 accent-cyan-400"
                  />
                  <span className="font-mono w-10 text-right">{val.toFixed(1)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-emerald-300">Chunk Vector (3D toy slice)</div>
              {dVec.map((val, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="font-mono w-8 text-slate-400">d[{idx}]</span>
                  <input
                    type="range"
                    min={-1}
                    max={2}
                    step={0.1}
                    value={val}
                    onChange={(e) => {
                      const next = [...dVec] as [number, number, number]
                      next[idx] = parseFloat(e.target.value)
                      setDVec(next)
                    }}
                    className="flex-1 accent-emerald-400"
                  />
                  <span className="font-mono w-10 text-right">{val.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
              <div className="text-slate-400 text-[10px]">FAISS IndexFlatL2 (d²)</div>
              <div className="text-lg font-bold text-cyan-300">{metrics.l2Sq.toFixed(4)}</div>
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
              <div className="text-slate-400 text-[10px]">Euclidean Distance (d)</div>
              <div className="text-lg font-bold text-white">{metrics.l2.toFixed(4)}</div>
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
              <div className="text-slate-400 text-[10px]">Cosine Similarity</div>
              <div className="text-lg font-bold text-emerald-300">{metrics.cos.toFixed(4)}</div>
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
              <div className="text-slate-400 text-[10px]">Dot Product</div>
              <div className="text-lg font-bold text-indigo-300">{metrics.dot.toFixed(4)}</div>
            </div>
          </div>
        </div>
      </div>

      <CodeViewer
        filePath="app/rag/embeddings.py"
        startLine={22}
        endLine={78}
        highlightLines={[55, 72]}
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}

export const DatabaseModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const tables = [
    { name: 'regions', group: 'Sales', cols: 'region_id (PK), region_name (UQ), regional_manager', rows: '5 rows (North, South, East, West, Central)' },
    { name: 'customers', group: 'Sales', cols: 'customer_id (PK), customer_name, customer_segment (IDX), region_id (FK, IDX), city, registration_date', rows: '1,000 rows' },
    { name: 'products', group: 'Sales', cols: 'product_id (PK), product_name, category (IDX), unit_cost, selling_price', rows: '100 rows across 5 categories' },
    { name: 'orders', group: 'Sales', cols: 'order_id (PK), customer_id (FK, IDX), order_date (IDX), order_status (IDX), payment_method', rows: '50,000 rows (Oct 2025 – Nov 2026)' },
    { name: 'order_items', group: 'Sales', cols: 'order_item_id (PK), order_id (FK, IDX), product_id (FK, IDX), quantity, unit_price, discount_percentage, total_amount, cost_amount', rows: '~95,000+ rows' },
    { name: 'returns', group: 'Sales', cols: 'return_id (PK), order_item_id (FK, UQ, IDX), return_date (IDX), return_reason, refund_amount, return_status', rows: '>1,000 rows' },
    { name: 'conversations', group: 'Memory', cols: 'conversation_id (PK), title, created_at, updated_at (IDX)', rows: 'Per chat thread' },
    { name: 'messages', group: 'Memory', cols: 'message_id (PK), conversation_id (FK CASCADE, IDX), role, content, metadata_json, timestamp', rows: 'Composite index ix_messages_conv_time' },
    { name: 'generated_reports', group: 'Memory', cols: 'report_id (PK), conversation_id (FK CASCADE, IDX), title, report_content, report_status, feedback, pdf_path, markdown_path', rows: 'Draft / Approved reports' },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Database className="w-4 h-4" />
          9 ORM Tables in `data/database/sales.db` (+ `checkpoints.db`)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {tables.map((t) => (
            <div key={t.name} className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-white">{t.name}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    t.group === 'Sales'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-purple-500/15 text-purple-300'
                  }`}
                >
                  {t.group}
                </span>
              </div>
              <div className="font-mono text-[11px] text-cyan-200 leading-relaxed">{t.cols}</div>
              <div className="text-[11px] text-slate-400">{t.rows}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-white">SQLAlchemy Repositories vs Raw SQL Tool</div>
            <p className="text-slate-300 leading-relaxed">
              Fixed dashboard metrics (<code>/sales/summary</code>) and report baselines use parameterized{' '}
              <code>OrderRepository</code> / <code>ProductRepository</code> / <code>ReturnRepository</code>{' '}
              via SQLAlchemy ORM. Ad-hoc natural language questions use{' '}
              <code>DataAnalystAgent</code> + <code>sql_tool.execute_safe_sql()</code> over a{' '}
              <code>sqlite3</code> <code>?mode=ro</code> URI connection with 7 safety checks and a{' '}
              5-second progress handler timeout.
            </p>
          </div>
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-white">SQL Operations vs FAISS Vector Search</div>
            <p className="text-slate-300 leading-relaxed">
              SQL answers exact aggregations (<code>SUM</code>, <code>COUNT</code>, <code>GROUP BY</code>,
              date ranges) over 95k+ structured rows in ~36ms. FAISS vector search answers fuzzy semantic
              policy/KPI questions over unstructured PDF prose where exact SQL joins do not exist.
            </p>
          </div>
        </div>
      </div>

      <CodeViewer
        filePath="app/tools/sql_tool.py"
        startLine={169}
        endLine={322}
        highlightLines={[187, 247]}
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}

export const LlmModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [selectedPrompt, setSelectedPrompt] = useState(0)

  const prompts = [
    { name: 'SQL_GENERATION_PROMPT', lines: [41, 57] as [number, number], status: 'Active', usedBy: 'DataAnalystAgent._generate_sql' },
    { name: 'SQL_RESULT_EXPLANATION_PROMPT', lines: [61, 70] as [number, number], status: 'Active', usedBy: 'DataAnalystAgent.run' },
    { name: 'KPI_EXPLANATION_PROMPT', lines: [74, 84] as [number, number], status: 'Active', usedBy: 'DocumentResearcherAgent.run' },
    { name: 'DOCUMENT_QA_PROMPT', lines: [88, 98] as [number, number], status: 'Active', usedBy: 'DocumentResearcherAgent.run' },
    { name: 'SUPERVISOR_ROUTING_PROMPT', lines: [102, 121] as [number, number], status: 'Active', usedBy: 'SalesSupervisorGraph._supervisor_node' },
    { name: 'DATA_ANALYST_PROMPT', lines: [125, 130] as [number, number], status: 'Unused (Dead Code)', usedBy: 'None' },
    { name: 'DOCUMENT_RESEARCHER_PROMPT', lines: [134, 139] as [number, number], status: 'Unused (Dead Code)', usedBy: 'None' },
    { name: 'REPORT_WRITER_PROMPT', lines: [143, 173] as [number, number], status: 'Active', usedBy: 'ReportWriterAgent.run' },
    { name: 'CONVERSATION_CONTEXT_PROMPT', lines: [177, 183] as [number, number], status: 'Active', usedBy: 'DataAnalystAgent._resolve_standalone_question' },
    { name: 'STRUCTURED_OUTPUT_PROMPT', lines: [187, 191] as [number, number], status: 'Unused (Dead Code)', usedBy: 'None' },
  ]

  const active = prompts[selectedPrompt]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          All 10 Prompts in `app/llm/prompts.py` (7 Active, 3 Unused)
        </div>
        <div className="flex flex-wrap gap-2">
          {prompts.map((p, idx) => (
            <button
              key={p.name}
              onClick={() => setSelectedPrompt(idx)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] border transition cursor-pointer ${
                selectedPrompt === idx
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold'
                  : p.status.includes('Unused')
                  ? 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                  : 'bg-[#070d1a] border-slate-800 text-slate-300'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-bold text-white">{active.name}</span> —{' '}
            <span className={active.status === 'Active' ? 'text-emerald-400' : 'text-amber-300'}>
              {active.status}
            </span>
          </div>
          <div className="font-mono text-slate-400">Used by: {active.usedBy}</div>
        </div>

        <CodeViewer
          filePath="app/llm/prompts.py"
          startLine={active.lines[0]}
          endLine={active.lines[1]}
          highlightLines={active.lines}
          onOpenFullFile={onOpenFile}
        />
      </div>
    </div>
  )
}
