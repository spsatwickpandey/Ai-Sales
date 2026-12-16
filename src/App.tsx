import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Search,
  CheckCircle2,
  Bookmark,
  Terminal,
  Home,
  Sparkles,
} from 'lucide-react'
import { CHAPTERS } from './data/chapters'
import { ChapterId, UserProgress } from './types/learning'
import { ChapterHeader } from './components/ChapterHeader'
import { KnowledgeCheck } from './components/KnowledgeCheck'
import { FileModal } from './components/FileModal'
import { OverviewChapter } from './chapters/OverviewChapter'
import { ArchitectureChapter } from './chapters/ArchitectureChapter'
import { ExecutionTraceChapter } from './chapters/ExecutionTraceChapter'
import {
  AgentByAgentModule,
  FastApiModule,
  LangChainModule,
  LangGraphModule,
  MultiAgentModule,
  PythonFundamentalsModule,
  StreamlitModule,
} from './chapters/StackDeepDives'
import {
  DatabaseModule,
  EmbeddingsVectorModule,
  LlmModule,
  RagModule,
} from './chapters/DataAndRagModules'
import { CodeExplorerModule, StateDataFlowModule } from './chapters/CodeAndStateModules'
import {
  EdgeCasesModule,
  InterviewModule,
  PerformanceModule,
  SecurityModule,
  TestingModule,
} from './chapters/AuditAndMasteryModules'

const STORAGE_KEY = 'sales_assistant_learning_progress_v1'

const DEFAULT_PROGRESS: UserProgress = {
  completedChapters: [],
  quizAnswers: {},
  predictAnswers: {},
  revisionTopics: [],
  lastVisitedChapter: 'overview',
}

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) }
      }
    } catch {
      // ignore corrupt storage
    }
    return DEFAULT_PROGRESS
  })

  const [activeChapterId, setActiveChapterId] = useState<ChapterId>(progress.lastVisitedChapter || 'overview')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [navSearch, setNavSearch] = useState('')
  const [modalFile, setModalFile] = useState<{ path: string; lines?: [number, number] } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...progress, lastVisitedChapter: activeChapterId })
      )
    } catch {
      // ignore storage quota errors
    }
  }, [progress, activeChapterId])

  const activeIndex = useMemo(
    () => CHAPTERS.findIndex((c) => c.id === activeChapterId),
    [activeChapterId]
  )
  const activeChapter = CHAPTERS[activeIndex >= 0 ? activeIndex : 0]
  const prevChapter = activeIndex > 0 ? CHAPTERS[activeIndex - 1] : null
  const nextChapter = activeIndex < CHAPTERS.length - 1 ? CHAPTERS[activeIndex + 1] : null

  const filteredChapters = useMemo(() => {
    const q = navSearch.trim().toLowerCase()
    if (!q) return CHAPTERS
    return CHAPTERS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.shortTitle.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.keyFiles.some((f) => f.toLowerCase().includes(q))
    )
  }, [navSearch])

  const groups = useMemo(
    () => Array.from(new Set(filteredChapters.map((c) => c.group))),
    [filteredChapters]
  )

  const openFile = (path: string, highlightLines?: [number, number]) => {
    setModalFile({ path, lines: highlightLines })
  }

  const toggleComplete = (id: ChapterId) => {
    setProgress((p) => {
      const exists = p.completedChapters.includes(id)
      return {
        ...p,
        completedChapters: exists
          ? p.completedChapters.filter((x) => x !== id)
          : [...p.completedChapters, id],
      }
    })
  }

  const toggleRevision = (id: ChapterId) => {
    setProgress((p) => {
      const exists = p.revisionTopics.includes(id)
      return {
        ...p,
        revisionTopics: exists
          ? p.revisionTopics.filter((x) => x !== id)
          : [...p.revisionTopics, id],
      }
    })
  }

  const handleQuizAnswer = (qId: string, optIdx: number) => {
    setProgress((p) => ({
      ...p,
      quizAnswers: { ...p.quizAnswers, [qId]: optIdx },
    }))
  }

  const handlePredictAnswer = (exId: string, optIdx: number) => {
    setProgress((p) => ({
      ...p,
      predictAnswers: { ...p.predictAnswers, [exId]: optIdx },
    }))
  }

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS)
    setActiveChapterId('overview')
  }

  const completionPct = Math.round((progress.completedChapters.length / CHAPTERS.length) * 100)

  const navigateChapter = (id: ChapterId) => {
    setActiveChapterId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderChapterContent = () => {
    switch (activeChapter.id) {
      case 'overview':
        return <OverviewChapter onOpenFile={openFile} />
      case 'architecture':
        return <ArchitectureChapter onOpenFile={openFile} />
      case 'execution-trace':
        return <ExecutionTraceChapter onOpenFile={openFile} />
      case 'streamlit':
        return <StreamlitModule onOpenFile={openFile} />
      case 'fastapi':
        return <FastApiModule onOpenFile={openFile} />
      case 'python-fundamentals':
        return <PythonFundamentalsModule onOpenFile={openFile} />
      case 'langchain':
        return <LangChainModule onOpenFile={openFile} />
      case 'langgraph':
        return <LangGraphModule onOpenFile={openFile} />
      case 'multi-agent':
        return <MultiAgentModule onOpenFile={openFile} />
      case 'agents':
        return <AgentByAgentModule onOpenFile={openFile} />
      case 'rag':
        return <RagModule onOpenFile={openFile} />
      case 'embeddings-vector':
        return <EmbeddingsVectorModule onOpenFile={openFile} />
      case 'database':
        return <DatabaseModule onOpenFile={openFile} />
      case 'llm':
        return <LlmModule onOpenFile={openFile} />
      case 'code-explorer':
        return <CodeExplorerModule onOpenFile={openFile} />
      case 'state-data-flow':
        return <StateDataFlowModule onOpenFile={openFile} />
      case 'edge-cases':
        return <EdgeCasesModule onOpenFile={openFile} />
      case 'security':
        return <SecurityModule onOpenFile={openFile} />
      case 'testing':
        return <TestingModule onOpenFile={openFile} />
      case 'performance':
        return <PerformanceModule onOpenFile={openFile} />
      case 'interview':
        return (
          <InterviewModule
            onOpenFile={openFile}
            progress={progress}
            onAnswerPredict={handlePredictAnswer}
            onResetProgress={resetProgress}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100 flex">
      {/* Collapsible Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-[#080f1f] border-r border-slate-800/90 transition-all duration-300 flex flex-col shrink-0 ${
          sidebarOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:w-0 overflow-hidden border-r-0'
        }`}
      >
        <div className="p-4 border-b border-slate-800/90 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 font-black text-sm shrink-0">
              AI
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">Sales Assistant Lab</div>
              <div className="text-[10px] text-cyan-400 font-mono truncate">
                Reverse-Engineered Docs
              </div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Widget */}
        <div className="px-4 py-3 border-b border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 font-medium">Mastery Progress</span>
            <span className="font-mono font-bold text-cyan-300">
              {progress.completedChapters.length}/{CHAPTERS.length} ({completionPct}%)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Search Chapters */}
        <div className="p-3 border-b border-slate-800/70">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search chapters or files..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#050a14] border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {groups.map((grp) => (
            <div key={grp}>
              <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {grp}
              </div>
              <div className="space-y-0.5">
                {filteredChapters
                  .filter((c) => c.group === grp)
                  .map((chap) => {
                    const isActive = chap.id === activeChapter.id
                    const isDone = progress.completedChapters.includes(chap.id)
                    const isRev = progress.revisionTopics.includes(chap.id)
                    return (
                      <button
                        key={chap.id}
                        onClick={() => navigateChapter(chap.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition cursor-pointer ${
                          isActive
                            ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30 font-semibold'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[10px] text-slate-500 w-4 shrink-0">
                            {chap.number.toString().padStart(2, '0')}
                          </span>
                          <span className="truncate">{chap.shortTitle}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {isRev && <Bookmark className="w-3 h-3 text-amber-400" />}
                          {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                      </button>
                    )
                  })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar with Breadcrumbs */}
        <header className="sticky top-0 z-30 bg-[#060b16]/90 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-0 truncate">
              <button
                onClick={() => navigateChapter('overview')}
                className="hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sales_Assistant_Bot</span>
              </button>
              <span>/</span>
              <span className="hidden md:inline text-slate-500">{activeChapter.group}</span>
              <span className="hidden md:inline">/</span>
              <span className="text-cyan-300 font-semibold truncate">{activeChapter.shortTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigateChapter('execution-trace')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-semibold text-cyan-200 transition cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" />
              Trace Execution
            </button>
            <button
              onClick={() => navigateChapter('architecture')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Architecture Map
            </button>
          </div>
        </header>

        {/* Chapter Body */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 py-8">
          <ChapterHeader
            chapter={activeChapter}
            isCompleted={progress.completedChapters.includes(activeChapter.id)}
            isRevisionMarked={progress.revisionTopics.includes(activeChapter.id)}
            onToggleComplete={() => toggleComplete(activeChapter.id)}
            onToggleRevision={() => toggleRevision(activeChapter.id)}
            onOpenFile={(p) => openFile(p)}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeChapter.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {renderChapterContent()}

              <KnowledgeCheck
                questions={activeChapter.quiz}
                answers={progress.quizAnswers}
                onAnswer={handleQuizAnswer}
                onOpenFile={(p) => openFile(p)}
              />
            </motion.div>
          </AnimatePresence>

          {/* Prev / Next Navigation Footer */}
          <div className="mt-12 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            {prevChapter ? (
              <button
                onClick={() => navigateChapter(prevChapter.id)}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-slate-800 bg-[#0b1324] hover:border-cyan-500/40 text-left transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-cyan-400" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Previous</div>
                  <div className="text-xs font-bold text-white">
                    {prevChapter.number}. {prevChapter.shortTitle}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextChapter && (
              <button
                onClick={() => navigateChapter(nextChapter.id)}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-cyan-500/30 bg-[#0b1324] hover:border-cyan-400 text-right transition cursor-pointer"
              >
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-cyan-400">Next Chapter</div>
                  <div className="text-xs font-bold text-white">
                    {nextChapter.number}. {nextChapter.shortTitle}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-cyan-400" />
              </button>
            )}
          </div>
        </main>
      </div>

      {/* Global Full-File Source Inspector Modal */}
      <FileModal
        filePath={modalFile?.path || null}
        highlightLines={modalFile?.lines}
        onClose={() => setModalFile(null)}
      />
    </div>
  )
}

export default App
