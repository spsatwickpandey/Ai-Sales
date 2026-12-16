import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Bot,
  Code2,
  GitBranch,
  Globe,
  Monitor,
  Shield,
  Workflow,
} from 'lucide-react'
import { CodeViewer } from '../components/CodeViewer'
import { ImprovementBanner } from '../components/ImprovementBanner'
import { PYTHON_FUNDAMENTALS } from '../data/codeExplorerData'
import { AGENT_STATE_KEYS, LANGCHAIN_COMPONENTS } from '../data/deepDivesData'

interface ModuleProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

export const StreamlitModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [activePage, setActivePage] = useState<'chat' | 'dashboard' | 'report' | 'settings'>('chat')

  const pages = {
    chat: {
      title: 'Chat Assistant',
      fn: 'render_chat_assistant(health)',
      lines: [440, 567] as [number, number],
      details:
        'Provides 4 Quick Question buttons (L458-463), renders message history with expandable SQL Query Transparency, Document Citations, Execution Metrics, and inline HITL Report Review controls. Submits queries to POST /ask.',
    },
    dashboard: {
      title: 'Sales Dashboard',
      fn: 'render_sales_dashboard(health)',
      lines: [569, 642] as [number, number],
      details:
        'Calls GET /sales/summary directly (bypassing LangGraph/LLMs) and renders 5 KPI cards (Total Revenue, Profit, Active Orders, AOV, Return Rate), regional bar chart, monthly line chart, and Top 5 Products table in INR.',
    },
    report: {
      title: 'Generate Report',
      fn: 'render_report_generator(health)',
      lines: [644, 707] as [number, number],
      details:
        'Offers 5 report templates (Monthly, Quarterly, Regional, Product Performance, Custom). Calls POST /report with is_report_request=True, then renders Draft -> Approve / Revise / Download PDF & Markdown controls.',
    },
    settings: {
      title: 'Settings',
      fn: 'render_settings(health)',
      lines: [709, 727] as [number, number],
      details:
        'Displays BACKEND_URL, Swagger /docs URL, online status, and whether OPENAI_API_KEY is configured on the backend—never showing the key itself.',
    },
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Monitor className="w-4 h-4" />
          Streamlit’s Rerun Execution Model & Session State
        </div>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
          Unlike React (which updates only changed DOM components), Streamlit executes{' '}
          <code className="text-cyan-300">frontend/streamlit_app.py</code>{' '}
          <strong>from top to bottom</strong> inside <code className="text-cyan-300">main()</code> (L729–747) on
          every button click, radio change, or chat submit—and also explicitly calls{' '}
          <code className="text-cyan-300">st.rerun()</code> after API mutations (L328, L350, L382, L435, L562, L696).
          Because local Python variables reset on each rerun, persistent UI state lives in{' '}
          <code className="text-cyan-300">st.session_state</code> initialized by{' '}
          <code>init_session_state()</code> (L246–256):
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs font-mono">
          {[
            { k: 'page', def: '"Chat Assistant"', desc: 'Active radio tab' },
            { k: 'conversation_id', def: 'None', desc: 'Current thread UUID' },
            { k: 'messages', def: '[]', desc: 'Chat message list' },
            { k: 'active_report', def: 'None', desc: 'Draft/Approved report' },
            { k: 'pending_prompt', def: 'None', desc: 'Quick button prompt' },
            { k: 'nav_radio', def: 'Sidebar widget', desc: 'Synced via _nav_target' },
          ].map((s) => (
            <div key={s.k} className="rounded-xl bg-[#070d1a] border border-slate-800 p-3">
              <div className="text-cyan-300 font-bold">{s.k}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{s.def}</div>
              <div className="text-[11px] text-slate-300 mt-1 font-sans">{s.desc}</div>
            </div>
          ))}
        </div>

        <ImprovementBanner title="OBSERVED REAL-CODE BUG — SQL RESULTS MISSING ON RELOAD">
          In <code>frontend/streamlit_app.py:551</code>, live chat saves{' '}
          <code>"sql_results": data.get("sql_results")</code> in memory inside{' '}
          <code>st.session_state.messages</code>, NOT inside <code>metadata</code>. Meanwhile{' '}
          <code>ChatService.process_ask()</code> (<code>app/services/chat_service.py:144-153</code>)
          persists <code>sql_query</code> in <code>Message.metadata_json</code> but omits{' '}
          <code>sql_results</code>. Result: when you click a saved conversation in the sidebar (
          <code>load_conversation()</code>), the SQL query expander appears, but the DataFrame table is gone.
        </ImprovementBanner>
      </div>

      {/* 4 Pages Explorer */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(pages) as Array<keyof typeof pages>).map((key) => (
            <button
              key={key}
              onClick={() => setActivePage(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                activePage === key
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-[#070d1a] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {pages[key].title}
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 text-xs md:text-sm text-slate-300">
          <div className="font-mono text-cyan-300 font-semibold mb-1">{pages[activePage].fn}</div>
          <p>{pages[activePage].details}</p>
        </div>
        <CodeViewer
          filePath="frontend/streamlit_app.py"
          startLine={pages[activePage].lines[0]}
          endLine={Math.min(pages[activePage].lines[1], pages[activePage].lines[0] + 75)}
          highlightLines={pages[activePage].lines}
          onOpenFullFile={onOpenFile}
        />
      </div>
    </div>
  )
}

export const FastApiModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const routes = [
    { method: 'GET', path: '/health', auth: 'Public', handler: 'health_check()', file: 'app/api/routes/health.py:11', resp: 'dict (status, application, openai_configured)' },
    { method: 'GET', path: '/sales/summary', auth: 'X-API-Key', handler: 'get_sales_summary(db)', file: 'app/api/routes/sales.py:19', resp: 'SalesSummaryResponse' },
    { method: 'POST', path: '/ask', auth: 'X-API-Key', handler: 'ask_question(payload, chat_service)', file: 'app/api/routes/chat.py:25', resp: 'AskResponse' },
    { method: 'GET', path: '/conversations', auth: 'X-API-Key', handler: 'list_conversations(chat_service)', file: 'app/api/routes/chat.py:37', resp: 'List[ConversationSummary]' },
    { method: 'POST', path: '/conversations', auth: 'X-API-Key', handler: 'create_conversation(payload, chat_service)', file: 'app/api/routes/chat.py:49', resp: 'ConversationSummary (201)' },
    { method: 'GET', path: '/conversations/{id}', auth: 'X-API-Key', handler: 'get_conversation(id, chat_service)', file: 'app/api/routes/chat.py:63', resp: 'ConversationDetailResponse' },
    { method: 'DELETE', path: '/conversations/{id}', auth: 'X-API-Key', handler: 'delete_conversation(id, chat_service)', file: 'app/api/routes/chat.py:81', resp: '{"deleted": True, ...}' },
    { method: 'POST', path: '/report', auth: 'X-API-Key', handler: 'generate_report(payload, report_service)', file: 'app/api/routes/reports.py:18', resp: 'ReportResponse (draft)' },
    { method: 'POST', path: '/report/{id}/approve', auth: 'X-API-Key', handler: 'approve_report(id, report_service)', file: 'app/api/routes/reports.py:34', resp: 'ReportResponse (approved)' },
    { method: 'POST', path: '/report/{id}/revise', auth: 'X-API-Key', handler: 'revise_report(id, payload, report_service)', file: 'app/api/routes/reports.py:52', resp: 'ReportResponse (draft)' },
    { method: 'GET', path: '/report/{id}/download', auth: 'X-API-Key', handler: 'download_report(id, format, report_service)', file: 'app/api/routes/reports.py:71', resp: 'FileResponse (pdf|md)' },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Globe className="w-4 h-4" />
          All 11 FastAPI Routes & Security Boundaries
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0d1629] text-slate-300 border-b border-slate-800">
                <th className="p-3">Method</th>
                <th className="p-3">Path</th>
                <th className="p-3">Auth</th>
                <th className="p-3">Handler</th>
                <th className="p-3">Response Model</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {routes.map((r) => (
                <tr key={`${r.method}-${r.path}`} className="hover:bg-slate-900/50">
                  <td className="p-3 font-mono font-bold text-cyan-300">{r.method}</td>
                  <td className="p-3 font-mono text-white">{r.path}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        r.auth === 'Public'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {r.auth}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-slate-300">
                    <button
                      onClick={() => onOpenFile(r.file.split(':')[0])}
                      className="hover:underline text-left cursor-pointer"
                    >
                      {r.handler}
                    </button>
                  </td>
                  <td className="p-3 font-mono text-slate-400">{r.resp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sync vs Async Deep Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 text-xs space-y-2">
            <div className="font-bold text-white">`def` vs `async def` & `invoke` vs `ainvoke`</div>
            <p className="text-slate-300 leading-relaxed">
              In this codebase, <code>lifespan()</code> and <code>safe_global_exception_handler()</code> are{' '}
              <code>async def</code>, while <strong>every route handler</strong> is synchronous{' '}
              <code>def</code>! Why? Because <code>SalesSupervisorGraph.invoke_query()</code> calls
              synchronous <code>graph.invoke()</code>, synchronous <code>ChatOpenAI.invoke()</code>, and
              synchronous <code>sqlite3</code>/<code>SQLAlchemy</code>. FastAPI automatically runs{' '}
              <code>def</code> routes in an AnyIO worker threadpool so the main event loop is not blocked.
            </p>
          </div>
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 text-xs space-y-2">
            <div className="font-bold text-white">Authentication vs Authorization</div>
            <p className="text-slate-300 leading-relaxed">
              <code>verify_api_key()</code> (<code>app/core/security.py:34-48</code>) performs{' '}
              <strong>Authentication</strong> (verifying the caller possesses{' '}
              <code>BACKEND_API_KEY</code> via constant-time <code>hmac.compare_digest</code>). However,
              the API currently has <strong>no per-user Authorization (RBAC)</strong>: any holder of the
              shared key can read or delete any <code>conversation_id</code>.
            </p>
          </div>
        </div>
      </div>

      <CodeViewer
        filePath="app/api/main.py"
        startLine={30}
        endLine={92}
        highlightLines={[50, 74]}
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}

export const PythonFundamentalsModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  return (
    <div className="space-y-4">
      {PYTHON_FUNDAMENTALS.map((item) => (
        <div
          key={item.concept}
          className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white">{item.concept}</h3>
            </div>
            <button
              onClick={() => onOpenFile(item.filePath, item.lineRange)}
              className="font-mono text-xs text-cyan-300 hover:underline cursor-pointer"
            >
              {item.filePath}:L{item.lineRange[0]}–{item.lineRange[1]}
            </button>
          </div>
          <div className="text-xs text-cyan-200 bg-cyan-950/20 border border-cyan-500/20 rounded-lg px-3 py-2">
            <strong>Why used in this project:</strong> {item.whyItMattersHere}
          </div>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{item.explanation}</p>
          <pre className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5 text-xs font-mono text-emerald-200 overflow-x-auto">
            {item.miniExample}
          </pre>
        </div>
      ))}
    </div>
  )
}

export const LangChainModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <Workflow className="w-4 h-4" />
          Actual LangChain Usage vs Deliberate Omissions
        </div>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
          Unlike tutorial apps that chain everything with LCEL pipes (<code>prompt | llm | StrOutputParser()</code>)
          or <code>AgentExecutor</code>, this codebase uses LangChain primarily as a{' '}
          <strong>standardized model, message, document, splitter, and vector-store abstraction layer</strong>.
          Orchestration is handled by <strong>LangGraph</strong>, and tools are plain Python functions called
          deterministically inside agent <code>.run()</code> methods.
        </p>

        {/* Visual Data Flow for actual ChatOpenAI invocation */}
        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Actual LLM Invocation Pipeline in Every Agent (No LCEL Pipes Used)
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {[
              'SystemMessage(PROMPT)',
              'HumanMessage(Context)',
              'ChatOpenAI.invoke([...])',
              'AIMessage(.content, .usage_metadata)',
              'extract_token_usage()',
            ].map((box, i, arr) => (
              <React.Fragment key={box}>
                <span className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-200">
                  {box}
                </span>
                {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500" />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LANGCHAIN_COMPONENTS.map((comp) => (
            <div
              key={comp.name}
              className="rounded-xl border border-slate-800 bg-[#070d1a] p-4 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white text-sm">{comp.name}</span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
                  {comp.package}
                </span>
              </div>
              <div className="font-mono text-[11px] text-cyan-400">
                <button
                  onClick={() => onOpenFile(comp.usedIn.split(':')[0].split(',')[0].trim())}
                  className="hover:underline cursor-pointer"
                >
                  {comp.usedIn}
                </button>
              </div>
              <p className="text-slate-300">{comp.whatIsIt}</p>
              <p className="text-slate-400">
                <strong className="text-slate-200">Why here:</strong> {comp.whyUsedHere}
              </p>
              <p className="text-slate-400">
                <strong className="text-slate-200">Args/Returns:</strong> {comp.args} → {comp.returns}
              </p>
              <p className="text-amber-200/80">
                <strong className="text-amber-300">Alternative:</strong> {comp.alternatives}
              </p>
            </div>
          ))}
        </div>
      </div>

      <CodeViewer
        filePath="app/llm/model_factory.py"
        startLine={28}
        endLine={76}
        highlightLines={[40, 61]}
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}

export const LangGraphModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [selectedRoute, setSelectedRoute] = useState<
    'data_analyst' | 'document_researcher' | 'multi_agent_report' | 'report_revision' | 'reject_or_clarify'
  >('multi_agent_report')

  const routePaths: Record<typeof selectedRoute, { path: string[]; reason: string }> = {
    data_analyst: {
      path: ['START', 'supervisor', 'data_analyst', 'END'],
      reason: '_route_after_supervisor -> "data_analyst"; _route_after_data_analyst sees route != "multi_agent_report" -> END.',
    },
    document_researcher: {
      path: ['START', 'supervisor', 'document_researcher', 'END'],
      reason: '_route_after_supervisor -> "document_researcher"; _route_after_document_researcher sees route != "multi_agent_report" -> END.',
    },
    multi_agent_report: {
      path: ['START', 'supervisor', 'data_analyst', 'document_researcher', 'report_writer', 'END'],
      reason: '_route_after_supervisor -> "data_analyst" -> _route_after_data_analyst -> "document_researcher" -> _route_after_document_researcher -> "report_writer" -> END.',
    },
    report_revision: {
      path: ['START', 'supervisor', 'report_writer', 'END'],
      reason: '_route_after_supervisor jumps straight to "report_writer", reusing checkpointed analyst_findings, research_findings, and report_draft!',
    },
    reject_or_clarify: {
      path: ['START', 'supervisor', 'reject_or_clarify', 'END'],
      reason: '_route_after_supervisor -> "reject_or_clarify" -> END without touching SQLite, FAISS, or downstream agents.',
    },
  }

  return (
    <div className="space-y-6">
      {/* Interactive Conditional Routing Simulator */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
          <GitBranch className="w-4 h-4" />
          Interactive Conditional Routing & Topology Visualizer
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(routePaths) as Array<keyof typeof routePaths>).map((rt) => (
            <button
              key={rt}
              onClick={() => setSelectedRoute(rt)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition cursor-pointer ${
                selectedRoute === rt
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold'
                  : 'bg-[#070d1a] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              route="{rt}"
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {routePaths[selectedRoute].path.map((node, i, arr) => (
              <React.Fragment key={`${node}-${i}`}>
                <motion.span
                  key={`${selectedRoute}-${node}`}
                  initial={{ scale: 0.9, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border ${
                    node === 'START' || node === 'END'
                      ? 'bg-slate-800 border-slate-600 text-slate-200'
                      : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                  }`}
                >
                  {node}
                </motion.span>
                {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-cyan-400" />}
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs text-slate-300">{routePaths[selectedRoute].reason}</p>
        </div>

        {/* Sequential vs Parallel Explanation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-white">Sequential vs Parallel Execution</div>
            <p className="text-slate-300 leading-relaxed">
              This project executes <strong>100% sequentially</strong> (never parallel fan-out). Even on{' '}
              <code>multi_agent_report</code>, <code>data_analyst</code> finishes completely before{' '}
              <code>document_researcher</code> starts. Why? Because <code>DocumentResearcherAgent</code>{' '}
              reads <code>standalone_question</code> resolved by <code>DataAnalystAgent</code> (L38 of{' '}
              <code>document_researcher.py</code>).
            </p>
          </div>
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-amber-300">How Parallel Execution Could Be Introduced</div>
            <p className="text-slate-300 leading-relaxed">
              To run <code>data_analyst</code> and <code>document_researcher</code> concurrently in
              LangGraph, move <code>_resolve_standalone_question</code> into <code>supervisor</code>,
              return a list of target nodes (or <code>Send()</code> objects) from{' '}
              <code>_route_after_supervisor</code>, and add reducers (<code>operator.add</code>) on{' '}
              <code>agent_used</code>, <code>tools_invoked</code>, <code>errors</code>, and custom merge
              reducers on <code>token_usage</code> so parallel updates don’t overwrite each other!
            </p>
          </div>
        </div>
      </div>

      {/* State Keys & Reducers Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <h3 className="text-base font-bold text-white">
          AgentState Reducers & Turn Reset Behavior ({AGENT_STATE_KEYS.length} keys)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-slate-800 max-h-[360px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-[#0d1629] text-slate-300 border-b border-slate-800">
              <tr>
                <th className="p-2.5">Key</th>
                <th className="p-2.5">Reducer</th>
                <th className="p-2.5">Reset Each Turn?</th>
                <th className="p-2.5">Written By</th>
                <th className="p-2.5">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {AGENT_STATE_KEYS.map((k) => (
                <tr key={k.key} className="hover:bg-slate-900/40">
                  <td className="p-2.5 font-mono text-cyan-300 font-semibold">{k.key}</td>
                  <td className="p-2.5 font-mono text-[11px]">
                    <span
                      className={
                        k.reducer.includes('operator.add') ? 'text-emerald-300' : 'text-slate-400'
                      }
                    >
                      {k.reducer}
                    </span>
                  </td>
                  <td className="p-2.5 text-[11px]">
                    {k.resetEachTurn ? (
                      <span className="text-amber-300">Yes (unless revision)</span>
                    ) : (
                      <span className="text-slate-400">Preserved in checkpoint</span>
                    )}
                  </td>
                  <td className="p-2.5 text-[11px] text-slate-300">{k.writtenBy.join(', ')}</td>
                  <td className="p-2.5 text-slate-300">{k.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CodeViewer
        filePath="app/agents/supervisor.py"
        startLine={218}
        endLine={319}
        highlightLines={[241, 279]}
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}

export const MultiAgentModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const concepts = [
    { term: 'LLM', desc: 'Stateless text/JSON generator (`ChatOpenAI` in `model_factory.py`) taking messages and returning an `AIMessage`.' },
    { term: 'Tool', desc: 'Deterministic Python capability (`execute_safe_sql`, `FinancialCalculator`, `search_company_documents`) with strict guardrails.' },
    { term: 'Chain', desc: 'A linear sequence of prompt -> LLM -> parser. This project replaces traditional LCEL chains with direct `llm.invoke()` inside agent methods.' },
    { term: 'Agent', desc: 'A specialized component (`DataAnalystAgent`, `DocumentResearcherAgent`, `ReportWriterAgent`) combining prompts, tools, retries, and domain rules.' },
    { term: 'Node', desc: 'A LangGraph wrapper function (`_supervisor_node`, `_data_analyst_node`, etc.) receiving `AgentState` and returning a partial state update dict.' },
    { term: 'Graph', desc: 'Compiled `StateGraph(AgentState)` wiring nodes, conditional edges, `END`, and `SqliteSaver` checkpointer.' },
    { term: 'Supervisor', desc: '`SalesSupervisorGraph` acting as the central router + security gate that routes to the minimum required agents without agent-to-agent direct calls.' },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">7 Core Multi-Agent Terms Mapped to This Codebase</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {concepts.map((c) => (
            <div key={c.term} className="rounded-xl bg-[#070d1a] border border-slate-800 p-4 text-xs">
              <div className="text-cyan-300 font-bold text-sm mb-1">{c.term}</div>
              <p className="text-slate-300 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
          <Shield className="w-4 h-4" />
          How the Architecture Prevents Multi-Agent Failure Modes
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            {
              title: 'Infinite Agent Loops',
              how: 'Graph topology in _build_graph() is a strict DAG with zero back-edges. Max 4 nodes ever run per turn.',
            },
            {
              title: 'Repeated Tool Calls',
              how: 'Tools are invoked deterministically inside Python methods (e.g., max 1 SQL retry in DataAnalystAgent L179-189), not open-ended ReAct loops.',
            },
            {
              title: 'Invalid Routing',
              how: 'Checked against VALID_ROUTES set (supervisor.py:34-40); malformed JSON or unknown route falls back to "data_analyst".',
            },
            {
              title: 'Conflicting final_answer Writes',
              how: 'DocumentResearcherAgent checks `if state.get("route") == "document_researcher"` (L149) before setting final_answer so it doesn’t clobber downstream ReportWriter.',
            },
          ].map((g) => (
            <div key={g.title} className="rounded-xl bg-[#070d1a] border border-slate-800 p-4">
              <div className="font-bold text-white mb-1">{g.title}</div>
              <p className="text-slate-300">{g.how}</p>
            </div>
          ))}
        </div>
        <button
          onClick={() => onOpenFile('app/agents/supervisor.py', [241, 279])}
          className="text-xs font-mono text-cyan-400 hover:underline cursor-pointer"
        >
          Inspect _build_graph() in app/agents/supervisor.py →
        </button>
      </div>
    </div>
  )
}

export const AgentByAgentModule: React.FC<ModuleProps> = ({ onOpenFile }) => {
  const [selected, setSelected] = useState<'supervisor' | 'analyst' | 'researcher' | 'writer'>('analyst')

  const agents = {
    supervisor: {
      name: 'SalesSupervisorGraph (Supervisor & Security Gate)',
      file: 'app/agents/supervisor.py',
      lines: [43, 182] as [number, number],
      responsibility: 'Classifies requests (heuristic + GPT-5), blocks prompt injections/out-of-scope queries, resets turn state, and invokes compiled StateGraph.',
      prompt: 'SUPERVISOR_ROUTING_PROMPT (prompts.py:102-121)',
      tools: 'detect_prompt_injection(), sanitize_user_input()',
      stateIn: 'user_question, is_report_request, revision_feedback, report_draft',
      stateOut: 'route, route_reason, reset turn keys, token_usage',
      security: 'Blocks 9 injection regexes & 2 secret regexes before any downstream agent or DB tool runs.',
    },
    analyst: {
      name: 'DataAnalystAgent',
      file: 'app/agents/data_analyst.py',
      lines: [34, 281] as [number, number],
      responsibility: 'Resolves pronoun follow-ups, generates SQLite SELECT queries (1 auto-retry), runs Python financial math, optionally looks up KPI benchmarks, gathers report baseline snapshots, and writes INR explanations.',
      prompt: 'CONVERSATION_CONTEXT_PROMPT, SQL_GENERATION_PROMPT, SQL_RESULT_EXPLANATION_PROMPT',
      tools: 'execute_safe_sql(), FinancialCalculator.profit_margin(), format_inr(), lookup_kpi_definition(), ORM repositories (if is_report_request)',
      stateIn: 'user_question, messages, is_report_request',
      stateOut: 'standalone_question, sales_data, sql_query, sql_results, analyst_findings, final_answer',
      security: 'Relies on sql_tool.py 7-layer validation & ?mode=ro SQLite URI; sends up to 40 SQL rows to GPT-5.',
    },
    researcher: {
      name: 'DocumentResearcherAgent',
      file: 'app/agents/document_researcher.py',
      lines: [30, 151] as [number, number],
      responsibility: 'Retrieves top-4 chunks from local FAISS policy PDFs, chooses KPI vs Document QA prompt, enforces citation integrity, and returns NOT_FOUND_MESSAGE on missing evidence.',
      prompt: 'KPI_EXPLANATION_PROMPT or DOCUMENT_QA_PROMPT',
      tools: 'search_company_documents() -> PolicyDocumentRetriever.retrieve()',
      stateIn: 'standalone_question (or user_question), route',
      stateOut: 'document_context, document_sources, research_findings, final_answer (if route == document_researcher)',
      security: 'All retrieved chunks pass through sanitize_retrieved_context() and are labeled "Untrusted Reference Data".',
    },
    writer: {
      name: 'ReportWriterAgent (+ export_report_files)',
      file: 'app/agents/report_writer.py',
      lines: [34, 110] as [number, number],
      responsibility: 'Synthesizes analyst_findings (<=9000 chars) and research_findings (<=5000 chars) into a 12-section Markdown report, or updates an existing report_draft with human revision_feedback.',
      prompt: 'REPORT_WRITER_PROMPT (prompts.py:143-173)',
      tools: 'export_report_files() (called by ChatService/ReportService using ReportLab)',
      stateIn: 'analyst_findings, research_findings, document_sources, report_draft, revision_feedback',
      stateOut: 'report_draft, final_answer, agent_used',
      security: '_markdown_line_to_html() escapes &, <, > before ReportLab XML paragraph rendering.',
    },
  }

  const active = agents[selected]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(['supervisor', 'analyst', 'researcher', 'writer'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setSelected(k)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              selected === k
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-[#0b1324] border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            {agents[k].name.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">{active.name}</h2>
          <button
            onClick={() => onOpenFile(active.file, active.lines)}
            className="font-mono text-xs text-cyan-400 hover:underline cursor-pointer"
          >
            {active.file}:L{active.lines[0]}–{active.lines[1]}
          </button>
        </div>
        <p className="text-xs md:text-sm text-slate-300">{active.responsibility}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5 space-y-1.5">
            <div><strong className="text-cyan-300">Prompts:</strong> {active.prompt}</div>
            <div><strong className="text-cyan-300">Tools:</strong> {active.tools}</div>
          </div>
          <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5 space-y-1.5">
            <div><strong className="text-emerald-300">Reads State:</strong> {active.stateIn}</div>
            <div><strong className="text-amber-300">Writes State:</strong> {active.stateOut}</div>
          </div>
        </div>
        <div className="rounded-xl bg-rose-950/20 border border-rose-500/30 p-3 text-xs text-rose-200">
          <strong>Security Restrictions:</strong> {active.security}
        </div>
      </div>

      <CodeViewer
        filePath={active.file}
        startLine={active.lines[0]}
        endLine={Math.min(active.lines[1], active.lines[0] + 90)}
        highlightLines={active.lines}
        onOpenFullFile={onOpenFile}
      />
    </div>
  )
}
