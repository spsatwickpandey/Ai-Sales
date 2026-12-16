import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  ArrowRight,
  Cpu,
  FileCode2,
  GitCommitHorizontal,
  Database,
  Sparkles,
} from 'lucide-react'
import { EXECUTION_SCENARIOS } from '../data/executionTraceData'
import { CodeViewer } from '../components/CodeViewer'

interface ExecutionTraceChapterProps {
  onOpenFile: (path: string, highlightLines?: [number, number]) => void
}

const PIPELINE_STAGES = [
  { id: 'streamlit', label: 'Streamlit UI' },
  { id: 'fastapi', label: 'FastAPI' },
  { id: 'services', label: 'Service Layer' },
  { id: 'supervisor', label: 'Supervisor' },
  { id: 'data_analyst', label: 'Data Analyst' },
  { id: 'doc_researcher', label: 'Doc Researcher' },
  { id: 'report_writer', label: 'Report Writer' },
]

export const ExecutionTraceChapter: React.FC<ExecutionTraceChapterProps> = ({ onOpenFile }) => {
  const [scenarioId, setScenarioId] = useState(EXECUTION_SCENARIOS[0].id)
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(1)

  const scenario = useMemo(
    () => EXECUTION_SCENARIOS.find((s) => s.id === scenarioId) || EXECUTION_SCENARIOS[0],
    [scenarioId]
  )
  const step = scenario.steps[stepIndex] || scenario.steps[0]

  useEffect(() => {
    if (!isPlaying) return
    const intervalMs = Math.round(2800 / speed)
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= scenario.steps.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, intervalMs)
    return () => clearInterval(timer)
  }, [isPlaying, speed, scenario.steps.length])

  const handleSelectScenario = (id: string) => {
    setIsPlaying(false)
    setScenarioId(id)
    setStepIndex(0)
  }

  return (
    <div className="space-y-6">
      {/* Scenario Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {EXECUTION_SCENARIOS.map((sc) => {
          const active = sc.id === scenario.id
          return (
            <button
              key={sc.id}
              onClick={() => handleSelectScenario(sc.id)}
              className={`text-left rounded-xl p-3.5 border transition cursor-pointer ${
                active
                  ? 'border-cyan-400 bg-cyan-950/30 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 bg-[#0b1324] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                  {sc.badge}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {sc.steps.length} steps
                </span>
              </div>
              <div className="text-xs font-bold text-white">{sc.title}</div>
              <div className="text-[11px] text-slate-400 mt-1 line-clamp-2 italic">
                “{sc.query}”
              </div>
            </button>
          )
        })}
      </div>

      {/* Active Query Banner & Playback Controls */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">
              {scenario.endpoint} • {scenario.routeTaken}
            </div>
            <div className="text-base md:text-lg font-bold text-white">
              Query: <span className="text-cyan-300">“{scenario.query}”</span>
            </div>
            <p className="text-xs text-slate-300">{scenario.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setIsPlaying(false)
                setStepIndex(0)
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
              title="Restart"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
            <button
              onClick={() => {
                setIsPlaying(false)
                setStepIndex((i) => Math.max(0, i - 1))
              }}
              disabled={stepIndex === 0}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs text-slate-200 cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              onClick={() => {
                if (stepIndex >= scenario.steps.length - 1 && !isPlaying) {
                  setStepIndex(0)
                }
                setIsPlaying((p) => !p)
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : stepIndex > 0 && stepIndex < scenario.steps.length - 1 ? 'Resume' : 'Play'}
            </button>
            <button
              onClick={() => {
                setIsPlaying(false)
                setStepIndex((i) => Math.min(scenario.steps.length - 1, i + 1))
              }}
              disabled={stepIndex === scenario.steps.length - 1}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs text-slate-200 cursor-pointer"
            >
              Next
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1 bg-[#070d1a] border border-slate-800 rounded-lg px-2 py-1">
              <span className="text-[10px] text-slate-400">Speed</span>
              {[0.5, 1, 2, 3].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setSpeed(spd)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer ${
                    speed === spd
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Animated Stage Activation Bar */}
        <div className="pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isActive = step.componentId === stage.id
              const wasVisited = scenario.steps
                .slice(0, stepIndex + 1)
                .some((s) => s.componentId === stage.id)
              return (
                <React.Fragment key={stage.id}>
                  <motion.div
                    animate={{
                      scale: isActive ? 1.06 : 1,
                      borderColor: isActive ? '#22d3ee' : wasVisited ? '#0284c7' : '#1e293b',
                    }}
                    className={`relative px-3 py-2 rounded-xl border text-center min-w-[105px] shrink-0 transition-colors ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-200 shadow-md shadow-cyan-500/20'
                        : wasVisited
                        ? 'bg-slate-900 text-slate-200'
                        : 'bg-[#070d1a] text-slate-500'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activePulse"
                        className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-cyan-400 animate-ping"
                      />
                    )}
                    <div className="text-[11px] font-bold">{stage.label}</div>
                  </motion.div>
                  {idx < PIPELINE_STAGES.length - 1 && (
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 ${
                        wasVisited ? 'text-cyan-400' : 'text-slate-700'
                      }`}
                    />
                  )}
                </React.Fragment>
              )
            })}
          </div>

          {/* Clickable Step Scrubber */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {scenario.steps.map((s, idx) => (
              <button
                key={s.stepNumber}
                onClick={() => {
                  setIsPlaying(false)
                  setStepIndex(idx)
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition cursor-pointer ${
                  idx === stepIndex
                    ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                    : idx < stepIndex
                    ? 'bg-slate-800/80 text-cyan-300 border-slate-700'
                    : 'bg-[#070d1a] text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                #{s.stepNumber} {s.componentId}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step Details (All 13 Required Fields) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${scenario.id}-${step.stepNumber}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 xl:grid-cols-12 gap-6"
        >
          {/* Left Column: Metadata, Operations, State Diff */}
          <div className="xl:col-span-6 space-y-4">
            <div className="rounded-2xl border border-cyan-500/30 bg-[#0b1324] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 font-extrabold text-xs">
                    STEP {step.stepNumber} / {scenario.steps.length}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[11px] font-mono">
                    {step.callType}
                  </span>
                </div>
                <button
                  onClick={() => onOpenFile(step.filePath, step.highlightLines)}
                  className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400 hover:underline cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  {step.filePath}:L{step.highlightLines[0]}–{step.highlightLines[1]}
                </button>
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">{step.componentName}</h2>
                <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-[#070d1a] rounded-lg px-3 py-1.5 border border-slate-800">
                    <span className="text-slate-500">Class:</span>{' '}
                    <span className="text-slate-200">{step.className}</span>
                  </div>
                  <div className="bg-[#070d1a] rounded-lg px-3 py-1.5 border border-slate-800">
                    <span className="text-slate-500">Fn:</span>{' '}
                    <span className="text-cyan-300">{step.functionName}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5 space-y-2 text-xs">
                <div className="font-semibold text-cyan-400 uppercase tracking-wider text-[11px]">
                  Line-by-Line Explanation
                </div>
                {step.lineExplanations.map((le, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 shrink-0">
                      L{le.lines}
                    </span>
                    <span className="text-slate-300 leading-relaxed">{le.explanation}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 text-xs">
                <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5">
                  <div className="font-semibold text-slate-400 mb-1">Input Arguments & Structure</div>
                  <div className="font-mono text-cyan-200 text-[11px] break-all">
                    {step.inputArguments}
                  </div>
                  <div className="font-mono text-slate-400 text-[11px] mt-1 break-all">
                    Shape: {step.inputDataStructure}
                  </div>
                </div>

                <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-300 mb-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    Internal Operations
                  </div>
                  <ul className="space-y-1 text-slate-300 list-disc pl-4">
                    {step.internalOperations.map((op, i) => (
                      <li key={i}>{op}</li>
                    ))}
                  </ul>
                </div>

                {(step.stateBefore || step.stateAfter) && (
                  <div className="rounded-xl bg-[#070d1a] border border-indigo-500/30 p-3.5 space-y-2">
                    <div className="flex items-center gap-1.5 font-semibold text-indigo-300">
                      <Database className="w-3.5 h-3.5" />
                      LangGraph AgentState Diff
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[10.5px]">
                      <div className="p-2 rounded bg-slate-950 border border-slate-800 overflow-x-auto">
                        <div className="text-slate-500 mb-1">BEFORE</div>
                        <pre className="text-slate-300">
                          {JSON.stringify(step.stateBefore || {}, null, 2)}
                        </pre>
                      </div>
                      <div className="p-2 rounded bg-slate-950 border border-emerald-500/30 overflow-x-auto">
                        <div className="text-emerald-400 mb-1">AFTER UPDATE</div>
                        <pre className="text-emerald-200">
                          {JSON.stringify(step.stateAfter || {}, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-[#070d1a] border border-slate-800 p-3.5 space-y-1.5">
                  <div>
                    <span className="font-semibold text-emerald-400">Output / State Mod: </span>
                    <span className="text-slate-200">{step.outputOrStateMod}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <GitCommitHorizontal className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-cyan-300">Next Destination: </span>
                      <span className="font-mono text-slate-200">{step.nextDestination}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-1.5 pt-1 border-t border-slate-800/80">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-300">Why Required: </span>
                      <span className="text-slate-300">{step.whyRequired}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Highlighted Source Code */}
          <div className="xl:col-span-6">
            <CodeViewer
              filePath={step.filePath}
              startLine={step.codeWindow[0]}
              endLine={step.codeWindow[1]}
              highlightLines={step.highlightLines}
              title={`Actual Executed Source: ${step.filePath}`}
              maxHeight="720px"
              onOpenFullFile={onOpenFile}
            />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
