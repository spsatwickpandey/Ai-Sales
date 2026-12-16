import { ChapterMeta } from '../types/learning'

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'overview',
    number: 1,
    title: 'Project Overview & Codebase Inventory',
    shortTitle: 'Project Overview',
    group: 'Foundations',
    summary:
      'Complete reverse-engineered inventory of all 52 source files, entrypoints, active vs unused code, and actual system topology of BharatCommerce India Sales Insights Assistant.',
    objectives: [
      'Identify the two independent processes (FastAPI backend & Streamlit frontend) and how they boot.',
      'Inspect every module in app/, frontend/, and tests/ along with its callers, callees, and data.',
      'Distinguish active runtime execution paths from unused/dead code in the repository.',
    ],
    prerequisites: ['Basic Python modules & packages'],
    keyFiles: ['README.md', 'requirements.txt', 'run_backend.py', 'run_frontend.py', '.env.example'],
    quiz: [
      {
        id: 'q-ov-1',
        question: 'How does the Streamlit frontend access sales data and AI capabilities?',
        options: [
          'It imports SalesSupervisorGraph and SessionLocal directly from app/',
          'It communicates exclusively over HTTP (requests) with FastAPI using X-API-Key',
          'It reads data/database/sales.db directly in read-only mode',
          'It calls OpenAI SDK directly using OPENAI_API_KEY',
        ],
        correctIndex: 1,
        explanation:
          'frontend/streamlit_app.py (lines 215–243) uses requests.get/post/delete to call BACKEND_URL with the X-API-Key header and never imports app.* or reads OPENAI_API_KEY.',
        fileRef: 'frontend/streamlit_app.py:215-243',
      },
      {
        id: 'q-ov-2',
        question: 'Which prompt constants in app/llm/prompts.py are defined but never imported or used anywhere?',
        options: [
          'SUPERVISOR_ROUTING_PROMPT and REPORT_WRITER_PROMPT',
          'DATA_ANALYST_PROMPT, DOCUMENT_RESEARCHER_PROMPT, and STRUCTURED_OUTPUT_PROMPT',
          'SQL_GENERATION_PROMPT and KPI_EXPLANATION_PROMPT',
          'CONVERSATION_CONTEXT_PROMPT and DOCUMENT_QA_PROMPT',
        ],
        correctIndex: 1,
        explanation:
          'DATA_ANALYST_PROMPT (lines 125–130), DOCUMENT_RESEARCHER_PROMPT (134–139), and STRUCTURED_OUTPUT_PROMPT (187–191) are defined in app/llm/prompts.py but never referenced by any agent or service.',
        fileRef: 'app/llm/prompts.py:125-191',
      },
    ],
  },
  {
    id: 'architecture',
    number: 2,
    title: 'Interactive System Architecture Explorer',
    shortTitle: 'Architecture Explorer',
    group: 'Foundations',
    summary:
      'Zoomable, clickable React Flow architecture diagram mapping every real node and arrow across Streamlit, FastAPI, Services, LangGraph, Agents, Tools, SQLite, FAISS, and GPT-5.',
    objectives: [
      'Explore every component node, its exact Python file, inputs, outputs, and necessity.',
      'Inspect every connecting arrow to learn what triggers it, sync/async mode, and payload shape.',
      'Trace the separation between the Presentation, API, Service, Orchestration, and Persistence layers.',
    ],
    prerequisites: ['Project Overview'],
    keyFiles: ['app/api/main.py', 'app/services/chat_service.py', 'app/agents/supervisor.py', 'frontend/streamlit_app.py'],
    quiz: [
      {
        id: 'q-arch-1',
        question: 'Which SQLite database files are used by the application?',
        options: [
          'Only sales.db for everything including LangGraph checkpoints',
          'sales.db (business + conversation/report tables) and checkpoints.db (LangGraph SqliteSaver)',
          'PostgreSQL for sales and SQLite for checkpoints',
          'Three separate databases for sales, conversations, and FAISS metadata',
        ],
        correctIndex: 1,
        explanation:
          'app/core/config.py defines DATABASE_URL (default data/database/sales.db) for SQLAlchemy models and CHECKPOINT_DB_PATH (default data/database/checkpoints.db) for LangGraph SqliteSaver.',
        fileRef: 'app/core/config.py:41-45',
      },
    ],
  },
  {
    id: 'execution-trace',
    number: 3,
    title: 'Complete User Query Execution Trace',
    shortTitle: 'Execution Journey',
    group: 'Runtime & Core Stack',
    summary:
      'Animated, step-by-step code-level execution player following real queries from Streamlit chat input through FastAPI, LangGraph, agents, SQLite, FAISS, GPT-5, and back.',
    objectives: [
      'Play, pause, step forward/backward through every real Python function executed for a query.',
      'Inspect exact highlighted source lines, input arguments, state diffs, and next execution target.',
      'Compare execution traces for Multi-Agent Comparison, Quantitative SQL, Policy RAG, and Security/Revision.',
    ],
    prerequisites: ['Architecture Explorer'],
    keyFiles: [
      'frontend/streamlit_app.py',
      'app/api/routes/chat.py',
      'app/services/chat_service.py',
      'app/agents/supervisor.py',
      'app/agents/data_analyst.py',
      'app/agents/document_researcher.py',
      'app/agents/report_writer.py',
    ],
    quiz: [
      {
        id: 'q-trace-1',
        question: 'When a user asks "Compare North region revenue against its target.", which agents execute and in what order?',
        options: [
          'Document Researcher and Data Analyst run in parallel, then Report Writer',
          'Supervisor (heuristic) -> Data Analyst -> Document Researcher -> Report Writer (sequentially)',
          'Supervisor (LLM) -> Report Writer -> Data Analyst',
          'Only Data Analyst executes',
        ],
        correctIndex: 1,
        explanation:
          '_heuristic_route() matches target + revenue keywords -> "multi_agent_report". _route_after_supervisor sends it to data_analyst, _route_after_data_analyst chains to document_researcher, and _route_after_document_researcher chains to report_writer.',
        fileRef: 'app/agents/supervisor.py:90-103,219-275',
      },
    ],
  },
  {
    id: 'streamlit',
    number: 4,
    title: 'Streamlit Frontend Deep Dive',
    shortTitle: 'Streamlit Frontend',
    group: 'Runtime & Core Stack',
    summary:
      'How Streamlit’s top-to-bottom rerun execution model works, st.session_state lifecycle, 4 UI pages, HTTP API client wrappers, HITL report controls, and a real state-reload bug.',
    objectives: [
      'Understand why Streamlit re-executes frontend/streamlit_app.py on every widget interaction.',
      'Trace st.session_state keys across Chat Assistant, Sales Dashboard, Generate Report, and Settings.',
      'Spot why sql_results disappears from the UI when reloading an older conversation.',
    ],
    prerequisites: ['Basic Python', 'HTTP requests'],
    keyFiles: ['run_frontend.py', 'frontend/streamlit_app.py', '.streamlit/config.toml'],
    quiz: [
      {
        id: 'q-st-1',
        question: 'Why does the SQL results DataFrame disappear when you reload a previous conversation from the sidebar?',
        options: [
          'Streamlit deletes session_state on page refresh',
          'ChatService.process_ask() saves sql_query in Message.metadata_json, but omits sql_results from metadata_json',
          'FastAPI /conversations/{id} strips DataFrames',
          'SQLite cannot store JSON arrays',
        ],
        correctIndex: 1,
        explanation:
          'In app/services/chat_service.py:144-153, add_message() persists sql_query in metadata, not sql_results. streamlit_app.py:551 only caches sql_results in memory for the live turn.',
        fileRef: 'app/services/chat_service.py:140-154',
      },
    ],
  },
  {
    id: 'fastapi',
    number: 5,
    title: 'FastAPI Backend & Lifecycle',
    shortTitle: 'FastAPI Backend',
    group: 'Runtime & Core Stack',
    summary:
      'FastAPI app setup, @asynccontextmanager lifespan startup seeding, CORS policy, X-API-Key dependency, @lru_cache service singletons, all 10 routes, and sync vs async execution.',
    objectives: [
      'Trace everything initialize_application_data() executes before the first HTTP request arrives.',
      'Understand how Depends(verify_api_key) and Depends(get_chat_service) wire security and services.',
      'Distinguish def vs async def route handlers and invoke vs ainvoke in this backend.',
    ],
    prerequisites: ['Streamlit Frontend'],
    keyFiles: ['run_backend.py', 'app/api/main.py', 'app/api/dependencies.py', 'app/api/routes/chat.py', 'app/api/routes/reports.py', 'app/api/routes/sales.py', 'app/api/routes/health.py'],
    quiz: [
      {
        id: 'q-fa-1',
        question: 'Why do synchronous `def` routes like `ask_question` not freeze the FastAPI server during blocking LLM calls?',
        options: [
          'Python automatically converts def to async def at runtime',
          'FastAPI executes standard `def` endpoints in an AnyIO worker threadpool rather than on the main asyncio event loop',
          'Uvicorn spawns a new OS process per request',
          'ChatOpenAI uses non-blocking websockets',
        ],
        correctIndex: 1,
        explanation:
          'In FastAPI/Starlette, `def` path operations run inside an AnyIO worker threadpool so blocking I/O (requests, sqlite3, synchronous llm.invoke) does not block the event loop—though threadpool concurrency is still bounded.',
        fileRef: 'app/api/routes/chat.py:25-34',
      },
    ],
  },
  {
    id: 'python-fundamentals',
    number: 6,
    title: 'Python Fundamentals Used in This Project',
    shortTitle: 'Python Fundamentals',
    group: 'Runtime & Core Stack',
    summary:
      'Every Python language feature used in the codebase—@property, @staticmethod, @lru_cache, TypedDict + Annotated, Generic[T], Pydantic, @dataclass, closures, and context managers—explained on actual lines.',
    objectives: [
      'Read advanced Python idioms directly inside app/ without memorizing disconnected textbook syntax.',
      'Understand lazy initialization with @property and singleton caching with @lru_cache.',
      'See how TypedDict, BaseModel, BaseSettings, DeclarativeBase, and @dataclass each serve different layers.',
    ],
    prerequisites: ['Basic Python syntax'],
    keyFiles: ['app/core/config.py', 'app/services/chat_service.py', 'app/agents/state.py', 'app/database/repositories.py', 'app/tools/sql_tool.py'],
    quiz: [
      {
        id: 'q-py-1',
        question: 'Why does ChatService use a `@property def supervisor(self)` in app/services/chat_service.py:32-36?',
        options: [
          'To make supervisor read-only so Python blocks attribute access',
          'For lazy initialization: SalesSupervisorGraph (and SqliteSaver) is only constructed when first needed instead of at import/init time',
          'Because FastAPI requires all service attributes to be properties',
          'To run supervisor in a separate thread',
        ],
        correctIndex: 1,
        explanation:
          'ChatService.__init__ sets self._supervisor = None. Accessing self.supervisor lazily creates SalesSupervisorGraph() once, speeding up startup and simplifying test injection.',
        fileRef: 'app/services/chat_service.py:24-36',
      },
    ],
  },
  {
    id: 'langchain',
    number: 7,
    title: 'LangChain Implementation Deep Dive',
    shortTitle: 'LangChain Deep Dive',
    group: 'Agents & RAG',
    summary:
      'Exactly which LangChain primitives this project uses (ChatOpenAI, SystemMessage/HumanMessage/AIMessage, Embeddings, Document, RecursiveCharacterTextSplitter, FAISS) and what it deliberately omits.',
    objectives: [
      'Audit every LangChain import across app/ to separate used primitives from unused ones (no LCEL, no AgentExecutor, no bind_tools).',
      'Trace how SystemMessage + HumanMessage enter ChatOpenAI.invoke() and how usage_metadata is extracted.',
      'Evaluate trade-offs between direct invoke() vs LCEL chains and structured tool calling.',
    ],
    prerequisites: ['Python Fundamentals'],
    keyFiles: ['app/llm/model_factory.py', 'app/agents/utils.py', 'app/rag/embeddings.py', 'app/rag/text_splitter.py', 'app/rag/vector_store.py'],
    quiz: [
      {
        id: 'q-lc-1',
        question: 'How does this codebase invoke LangChain tools like execute_safe_sql and search_company_documents?',
        options: [
          'Via LLM tool-calling using llm.bind_tools([...]) and ToolNode',
          'Via LangChain AgentExecutor with ReAct prompts',
          'As deterministic Python function calls inside agent .run() methods without @tool or bind_tools',
          'Via LCEL RunnableParallel pipes',
        ],
        correctIndex: 2,
        explanation:
          'None of the functions in app/tools/ use LangChain @tool or bind_tools(). DataAnalystAgent and DocumentResearcherAgent call execute_safe_sql(), FinancialCalculator(), and search_company_documents() directly in Python.',
        fileRef: 'app/agents/data_analyst.py:175,212',
      },
    ],
  },
  {
    id: 'langgraph',
    number: 8,
    title: 'LangGraph Orchestration Deep Dive',
    shortTitle: 'LangGraph Deep Dive',
    group: 'Agents & RAG',
    summary:
      'StateGraph(AgentState), the 25-key state schema, Annotated[list, operator.add] vs overwrite fields, conditional edge routers, SqliteSaver checkpointing, and sequential vs parallel design.',
    objectives: [
      'Visualize the compiled StateGraph topology and every conditional routing function.',
      'Inspect STATE BEFORE -> NODE UPDATE -> STATE AFTER for every node, including why _supervisor_node resets stale keys.',
      'Understand how SqliteSaver persists thread_id=conversation_id and how update_state() appends assistant messages.',
    ],
    prerequisites: ['LangChain Deep Dive'],
    keyFiles: ['app/agents/state.py', 'app/agents/supervisor.py', 'app/memory/checkpointer.py'],
    quiz: [
      {
        id: 'q-lg-1',
        question: 'In AgentState (app/agents/state.py), which field uses a reducer instead of default overwrite semantics?',
        options: [
          'agent_used',
          'errors',
          'messages (using Annotated[List[Dict[str, str]], operator.add])',
          'token_usage',
        ],
        correctIndex: 2,
        explanation:
          'Only `messages` has `Annotated[List[Dict[str, str]], operator.add]` (line 15). All other 24 fields overwrite previous checkpoint values when returned from a node.',
        fileRef: 'app/agents/state.py:12-49',
      },
    ],
  },
  {
    id: 'multi-agent',
    number: 9,
    title: 'Multi-Agent System Architecture',
    shortTitle: 'Multi-Agent Architecture',
    group: 'Agents & RAG',
    summary:
      'Supervisor pattern vs hierarchical/handoff models, clear definitions (LLM vs Agent vs Tool vs Chain vs Node vs Graph vs Supervisor), animated communication flow, and loop-prevention guarantees.',
    objectives: [
      'Differentiate LLM, Agent, Tool, Chain, Node, Graph, and Supervisor in this exact repo.',
      'Trace how agents pass findings exclusively through shared AgentState (never direct agent-to-agent calls).',
      'Understand why infinite loops are structurally impossible in this DAG topology.',
    ],
    prerequisites: ['LangGraph Deep Dive'],
    keyFiles: ['app/agents/supervisor.py', 'app/agents/state.py'],
    quiz: [
      {
        id: 'q-ma-1',
        question: 'How does SalesSupervisorGraph guarantee that multi-agent execution cannot enter an infinite loop?',
        options: [
          'It sets recursion_limit=3 on graph.invoke()',
          'The graph is a strict Directed Acyclic Graph (DAG): conditional edges only move forward toward END with zero back-edges',
          'A loop counter in AgentState aborts after 5 turns',
          'Each agent catches RecursionError',
        ],
        correctIndex: 1,
        explanation:
          'In _build_graph() (app/agents/supervisor.py:241-279), edges only progress forward: supervisor -> data_analyst -> document_researcher -> report_writer -> END. No node can route back to supervisor or an earlier node.',
        fileRef: 'app/agents/supervisor.py:241-279',
      },
    ],
  },
  {
    id: 'agents',
    number: 10,
    title: 'Agent-by-Agent Deep Analysis',
    shortTitle: 'Agent-by-Agent Analysis',
    group: 'Agents & RAG',
    summary:
      'Dedicated breakdown of SalesSupervisorGraph, DataAnalystAgent, DocumentResearcherAgent, and ReportWriterAgent: responsibilities, prompts, tools, retries, state I/O, and guardrails.',
    objectives: [
      'Inspect every agent’s exact prompt, LLM calls, tool invocations, and error fallback behavior.',
      'Understand DataAnalystAgent’s 3-step LLM pipeline (standalone question -> SQL gen w/ 1 retry -> explanation).',
      'See how ReportWriterAgent handles both initial report drafts and human-feedback revisions.',
    ],
    prerequisites: ['Multi-Agent Architecture'],
    keyFiles: ['app/agents/supervisor.py', 'app/agents/data_analyst.py', 'app/agents/document_researcher.py', 'app/agents/report_writer.py'],
    quiz: [
      {
        id: 'q-ag-1',
        question: 'What happens if DataAnalystAgent generates invalid SQL on its first attempt?',
        options: [
          'It immediately crashes and returns HTTP 500',
          'It retries SQL generation once, passing previous_error and previous_sql back to _generate_sql()',
          'It falls back to DocumentResearcherAgent',
          'It executes the SQL anyway in read-only mode',
        ],
        correctIndex: 1,
        explanation:
          'In app/agents/data_analyst.py:179-189, if sql_res.success is False, it calls _generate_sql(..., previous_error=sql_res.error, previous_sql=raw_sql) once and re-runs execute_safe_sql().',
        fileRef: 'app/agents/data_analyst.py:178-190',
      },
    ],
  },
  {
    id: 'rag',
    number: 11,
    title: 'RAG Pipeline: Ingestion & Retrieval',
    shortTitle: 'RAG Deep Dive',
    group: 'Agents & RAG',
    summary:
      'Animated dual-pipeline explorer for Document Ingestion (ReportLab PDFs -> SHA-256 manifest -> PyMuPDF -> RecursiveCharacterTextSplitter -> FAISS) and Query Retrieval (Query -> Embedding -> Top-K -> Sanitization -> Grounded Citations).',
    objectives: [
      'Trace incremental SHA-256 manifest ingestion and when re-embedding is skipped vs rebuilt.',
      'Follow page-level metadata preservation from PyMuPDF through chunking to SourceCitation.',
      'Audit all 13 RAG edge cases (scanned PDFs, empty index, prompt injection in docs, conflicting docs, etc.).',
    ],
    prerequisites: ['LangChain Deep Dive'],
    keyFiles: ['app/rag/policy_generator.py', 'app/rag/ingestion.py', 'app/rag/pdf_loader.py', 'app/rag/text_splitter.py', 'app/rag/retriever.py', 'app/tools/document_search_tool.py'],
    quiz: [
      {
        id: 'q-rag-1',
        question: 'How does ingest_policy_documents() avoid calling the embedding API on every server restart?',
        options: [
          'It caches embeddings in SQLite',
          'It hashes each PDF with SHA-256 and compares against data/vector_store/manifest.json',
          'It checks file modification timestamps only',
          'It skips ingestion whenever data/documents/ is non-empty',
        ],
        correctIndex: 1,
        explanation:
          'app/rag/ingestion.py:47-62 computes SHA-256 hashes via LocalFAISSVectorStore.compute_file_hash() and compares current_hashes == previous_hashes loaded from manifest.json.',
        fileRef: 'app/rag/ingestion.py:47-62',
      },
    ],
  },
  {
    id: 'embeddings-vector',
    number: 12,
    title: 'Embeddings & FAISS Vector Search',
    shortTitle: 'Embeddings & Vector Search',
    group: 'Agents & RAG',
    summary:
      'CapgeminiEmbedding (Titan v2 proxy), exact FAISS IndexFlatL2 Euclidean distance semantics vs cosine similarity, and an interactive Vector Math Lab with live numerical calculations.',
    objectives: [
      'Understand why CapgeminiEmbedding embeds chunks one-by-one using the OpenAI SDK.',
      'Know the exact similarity metric used by FAISS.from_documents (squared L2 distance, where lower score = closer match).',
      'Experiment interactively with cosine similarity, dot product, L2 distance, and unit normalization.',
    ],
    prerequisites: ['RAG Deep Dive'],
    keyFiles: ['app/rag/embeddings.py', 'app/rag/vector_store.py', 'app/rag/retriever.py'],
    quiz: [
      {
        id: 'q-vec-1',
        question: 'What does a lower `score` in `store.similarity_search_with_score(query, k=4)` mean in this project?',
        options: [
          'Lower relevance (because it is cosine similarity)',
          'Higher relevance (because LangChain FAISS defaults to Euclidean L2 distance where 0.0 is identical)',
          'Higher BM25 rank',
          'Normalized probability between 0 and 1',
        ],
        correctIndex: 1,
        explanation:
          'LangChain’s FAISS.from_documents() uses faiss.IndexFlatL2 (Euclidean squared distance) by default unless configured otherwise. Smaller L2 distance = closer vector match.',
        fileRef: 'app/rag/vector_store.py:75',
      },
    ],
  },
  {
    id: 'database',
    number: 13,
    title: 'Database & Safe SQL Integration',
    shortTitle: 'Database & SQL Integration',
    group: 'Agents & RAG',
    summary:
      'SQLAlchemy 2.0 ORM schema (all 9 tables in sales.db), deterministic 50,000-order seeder, Repository pattern vs Data Analyst raw SQL pipeline, read-only URI mode, and progress-handler timeouts.',
    objectives: [
      'Explore all 6 sales tables and 3 conversation/report tables with their foreign keys and indexes.',
      'Compare SQLAlchemy ORM repositories (used by /sales/summary) with sql_tool.py (used by DataAnalystAgent).',
      'Inspect the 7-layer validation pipeline in validate_and_sanitize_sql() and execute_safe_sql().',
    ],
    prerequisites: ['Python Fundamentals'],
    keyFiles: ['app/database/connection.py', 'app/database/models.py', 'app/database/repositories.py', 'app/database/seed_database.py', 'app/tools/sql_tool.py'],
    quiz: [
      {
        id: 'q-db-1',
        question: 'How does execute_safe_sql() enforce SQL_TIMEOUT_SECONDS at the SQLite driver level?',
        options: [
          'Using Python signal.alarm()',
          'Using conn.set_progress_handler(_progress_handler, 10000) checking time.monotonic() > deadline',
          'Using asyncio.wait_for()',
          'Using PRAGMA busy_timeout only',
        ],
        correctIndex: 1,
        explanation:
          'app/tools/sql_tool.py:284-287 registers a SQLite progress handler invoked every 10,000 VM instructions; returning 1 aborts long-running queries when deadline passes.',
        fileRef: 'app/tools/sql_tool.py:284-287',
      },
    ],
  },
  {
    id: 'llm',
    number: 14,
    title: 'LLM Integration & Prompt Architecture',
    shortTitle: 'LLM Integration',
    group: 'Agents & RAG',
    summary:
      'Centralized model_factory.py, GPT-5 reasoning temperature handling, OpenAI-compatible base_url gateway support, all 10 prompts in prompts.py (7 active + 3 unused), and token tracking.',
    objectives: [
      'Understand why get_llm() omits `temperature` for models starting with `gpt-5`.',
      'Inspect all 10 prompts in app/llm/prompts.py and see where each is used (or unused).',
      'Trace extract_token_usage() across ChatOpenAI usage_metadata and response_metadata fallbacks.',
    ],
    prerequisites: ['LangChain Deep Dive'],
    keyFiles: ['app/llm/model_factory.py', 'app/llm/prompts.py', 'app/agents/utils.py'],
    quiz: [
      {
        id: 'q-llm-1',
        question: 'Why does get_llm() check `not target_model.startswith("gpt-5")` before setting temperature=0.0?',
        options: [
          'GPT-5 requires temperature=1.5',
          'GPT-5 reasoning models reject non-default temperature parameters unless omitted',
          'LangChain deprecates temperature on all models',
          'Because temperature is set in .env instead',
        ],
        correctIndex: 1,
        explanation:
          'Comment and code at app/llm/model_factory.py:52-57 explain that GPT-5 reasoning models only accept default temperature unless omitted, whereas non-GPT-5 models get temperature=0.0.',
        fileRef: 'app/llm/model_factory.py:52-57',
      },
    ],
  },
  {
    id: 'code-explorer',
    number: 15,
    title: 'Class-by-Class & Function-by-Function Explorer',
    shortTitle: 'Class & Function Explorer',
    group: 'Code & State',
    summary:
      'Interactive Call Hierarchy tree and searchable Class/Function inspector covering constructors (__init__), parameters, instance variables, side effects, callers, callees, and full source code.',
    objectives: [
      'Navigate the real call tree from FastAPI routes through Services, Supervisor, Agents, and Tools.',
      'Inspect every class, __init__ constructor, and method with exact line numbers.',
      'Jump directly from any symbol to its full syntax-highlighted implementation.',
    ],
    prerequisites: ['Python Fundamentals'],
    keyFiles: ['app/agents/supervisor.py', 'app/services/chat_service.py', 'app/services/report_service.py', 'app/memory/conversation_store.py', 'app/rag/vector_store.py'],
  },
  {
    id: 'state-data-flow',
    number: 16,
    title: 'State & Data Flow Explorer',
    shortTitle: 'State & Data Flow',
    group: 'Code & State',
    summary:
      'All 25 AgentState keys, node-by-node read/write matrix, Pydantic schema transformations (AskRequest -> AgentState -> AskResponse), and dual persistence across sales.db and checkpoints.db.',
    objectives: [
      'Track which node creates, reads, overwrites, or resets every key in AgentState.',
      'Trace data shape changes from HTTP JSON -> Pydantic -> TypedDict -> SQLite JSON -> HTTP Response.',
      'Understand why `report_draft` persists across turns in checkpoints.db and how ChatService syncs it.',
    ],
    prerequisites: ['LangGraph Deep Dive'],
    keyFiles: ['app/agents/state.py', 'app/schemas/chat.py', 'app/schemas/reports.py', 'app/services/chat_service.py'],
  },
  {
    id: 'edge-cases',
    number: 17,
    title: '28-Scenario Edge-Case & Failure Audit',
    shortTitle: 'Edge Cases & Failures',
    group: 'Audit & Mastery',
    summary:
      'Complete verified audit of all 28 runtime edge cases—distinguishing what is truly Handled vs Partially Handled vs Unhandled—with concrete recommended code fixes.',
    objectives: [
      'Audit how empty queries, LLM timeouts, rate limits, malformed PDFs, SQL injection, and concurrent requests actually behave.',
      'Separate existing runtime behavior from recommended improvements.',
      'Study concrete code patches for unhandled scenarios.',
    ],
    prerequisites: ['Complete Execution Journey'],
    keyFiles: ['app/tools/sql_tool.py', 'app/core/security.py', 'app/rag/pdf_loader.py', 'app/services/chat_service.py'],
  },
  {
    id: 'security',
    number: 18,
    title: 'Application Security Audit',
    shortTitle: 'Security Analysis',
    group: 'Audit & Mastery',
    summary:
      'Severity-ranked security review (Critical, High, Medium, Low, Informational) of SQL validation bypasses, FAISS pickle RCE, shared static API key, PII exposure, and prompt injection.',
    objectives: [
      'Discover real security gaps in sql_tool.py (comma-joins & quoted identifiers), vector_store.py (pickle), and api/auth.',
      'Trace harmless attack examples and understand why existing defenses pass or fail.',
      'Review concrete mitigations and how to write automated security tests for each.',
    ],
    prerequisites: ['Database & SQL Integration', 'RAG Deep Dive'],
    keyFiles: ['app/core/security.py', 'app/tools/sql_tool.py', 'app/rag/vector_store.py', 'app/core/logging_config.py'],
    quiz: [
      {
        id: 'q-sec-1',
        question: 'Which SQL query bypasses `_extract_table_aliases()` in `app/tools/sql_tool.py` to read the `conversations` table?',
        options: [
          'SELECT * FROM conversations',
          'SELECT * FROM orders, conversations',
          'SELECT * FROM orders; SELECT * FROM conversations',
          'SELECT * FROM sqlite_master',
        ],
        correctIndex: 1,
        explanation:
          '_extract_table_aliases() (app/tools/sql_tool.py:140-144) only extracts the identifier immediately after FROM or JOIN, missing comma-separated tables like `, conversations` and double-quoted identifiers like `"conversations"`.',
        fileRef: 'app/tools/sql_tool.py:140-165',
      },
    ],
  },
  {
    id: 'testing',
    number: 19,
    title: 'Testing & Evaluation Suite',
    shortTitle: 'Testing & Evaluation',
    group: 'Audit & Mastery',
    summary:
      'Breakdown of all 45 passing pytest tests across 8 test files—mocks, AppTest, SQLite tests—plus identified evaluation gaps (RAG precision/faithfulness & LLM-as-a-Judge).',
    objectives: [
      'Understand how RoutingTestLLM, ScriptedTestLLM, and DeterministicTestEmbeddings allow offline CI testing.',
      'Inspect how streamlit.testing.v1.AppTest verifies all 4 UI pages without launching servers.',
      'Identify missing evaluation metrics (retrieval relevance, groundedness, LLM-as-a-Judge) and how to add them.',
    ],
    prerequisites: ['Project Overview'],
    keyFiles: ['tests/test_agents.py', 'tests/test_api.py', 'tests/test_database.py', 'tests/test_frontend.py', 'tests/test_rag.py', 'tests/test_sql_safety.py'],
  },
  {
    id: 'performance',
    number: 20,
    title: 'Performance, Bottlenecks & Tech Alternatives',
    shortTitle: 'Performance & Optimization',
    group: 'Audit & Mastery',
    summary:
      'Objective trade-off analysis of every major technology choice (LangGraph, FastAPI, Streamlit, FAISS, SQLite, Titan v2, GPT-5) and real runtime bottlenecks observed in the code.',
    objectives: [
      'Identify current bottlenecks (per-query FAISS disk reload, sequential chunk embedding, sync llm.invoke).',
      'Defend why each technology fits this project and when alternatives (PostgreSQL, Qdrant, React, hybrid search) are better.',
      'Estimate migration steps for scaling to multi-tenant production.',
    ],
    prerequisites: ['Architecture Explorer'],
    keyFiles: ['app/rag/retriever.py', 'app/rag/embeddings.py', 'app/agents/supervisor.py', 'app/database/connection.py'],
  },
  {
    id: 'interview',
    number: 21,
    title: 'Interview Prep, Quizzes & Execution Labs',
    shortTitle: 'Interview Preparation',
    group: 'Audit & Mastery',
    summary:
      '4-level engineering interview bank (Basic -> Intermediate -> Advanced -> Code Implementation) plus interactive Predict-the-Execution debugging challenges and mastery progress tracker.',
    objectives: [
      'Practice defending every architectural, security, RAG, and LangGraph decision with exact file citations.',
      'Solve Predict-the-Execution code challenges to verify runtime intuition.',
      'Review quiz scores and mark topics for revision.',
    ],
    prerequisites: ['All previous chapters'],
    keyFiles: ['app/agents/supervisor.py', 'app/tools/sql_tool.py', 'app/rag/ingestion.py', 'app/services/report_service.py'],
  },
]
