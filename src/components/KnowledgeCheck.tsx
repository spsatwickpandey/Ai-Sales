import React from 'react'
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react'
import { QuizQuestion } from '../types/learning'

interface KnowledgeCheckProps {
  questions?: QuizQuestion[]
  answers: Record<string, number>
  onAnswer: (questionId: string, optionIndex: number) => void
  onOpenFile?: (path: string) => void
}

export const KnowledgeCheck: React.FC<KnowledgeCheckProps> = ({
  questions,
  answers,
  onAnswer,
  onOpenFile,
}) => {
  if (!questions || questions.length === 0) return null

  return (
    <div className="mt-10 rounded-2xl border border-cyan-500/25 bg-[#0a1324] p-6">
      <div className="flex items-center gap-2 mb-4">
        <HelpCircle className="w-5 h-5 text-cyan-400" />
        <h3 className="text-lg font-bold text-white">Knowledge Check</h3>
      </div>
      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const selected = answers[q.id]
          const hasAnswered = selected !== undefined
          const isCorrect = selected === q.correctIndex

          return (
            <div key={q.id} className="rounded-xl border border-slate-800 bg-[#070d1a] p-4">
              <p className="text-sm font-semibold text-slate-100 mb-3">
                {qIdx + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, idx) => {
                  const chosen = selected === idx
                  const rightOption = idx === q.correctIndex
                  let cls =
                    'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-cyan-500/40 hover:bg-slate-900'
                  if (hasAnswered) {
                    if (rightOption) {
                      cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
                    } else if (chosen) {
                      cls = 'border-rose-500/60 bg-rose-500/10 text-rose-200'
                    } else {
                      cls = 'border-slate-800/60 bg-slate-900/30 text-slate-500'
                    }
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => onAnswer(q.id, idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs md:text-sm transition flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                    >
                      <span>{opt}</span>
                      {hasAnswered && rightOption && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {hasAnswered && chosen && !rightOption && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </button>
                  )
                })}
              </div>
              {hasAnswered && (
                <div
                  className={`mt-3 p-3 rounded-lg text-xs leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                      : 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                  }`}
                >
                  <div className="font-semibold mb-1">
                    {isCorrect ? 'Correct!' : 'Not quite — here is what the code actually does:'}
                  </div>
                  <p>{q.explanation}</p>
                  {q.fileRef && (
                    <button
                      onClick={() => onOpenFile?.(q.fileRef!.split(':')[0])}
                      className="mt-1.5 inline-block font-mono text-[11px] text-cyan-300 underline cursor-pointer"
                    >
                      Inspect {q.fileRef}
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
