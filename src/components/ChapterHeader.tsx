import React from 'react'
import { CheckCircle2, Bookmark, BookOpen, ArrowRight, FileText } from 'lucide-react'
import { ChapterMeta } from '../types/learning'

interface ChapterHeaderProps {
  chapter: ChapterMeta
  isCompleted: boolean
  isRevisionMarked: boolean
  onToggleComplete: () => void
  onToggleRevision: () => void
  onOpenFile: (path: string) => void
}

export const ChapterHeader: React.FC<ChapterHeaderProps> = ({
  chapter,
  isCompleted,
  isRevisionMarked,
  onToggleComplete,
  onToggleRevision,
  onOpenFile,
}) => {
  return (
    <div className="mb-8 rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0d1629] via-[#0a1222] to-[#080e1c] p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            Chapter {chapter.number} / 21
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
            {chapter.group}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleRevision}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              isRevisionMarked
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isRevisionMarked ? 'Marked for Revision' : 'Needs Revision'}
          </button>
          <button
            onClick={onToggleComplete}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/25'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-2">
        {chapter.title}
      </h1>
      <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-5">
        {chapter.summary}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            Learning Objectives
          </div>
          <ul className="space-y-1.5">
            {chapter.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs md:text-sm text-slate-300">
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-1" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Primary Source Files
          </div>
          <div className="flex flex-wrap gap-1.5">
            {chapter.keyFiles.map((file) => (
              <button
                key={file}
                onClick={() => onOpenFile(file)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border border-slate-700/80 transition cursor-pointer"
              >
                <FileText className="w-3 h-3 text-slate-400" />
                {file}
              </button>
            ))}
          </div>
          {chapter.prerequisites.length > 0 && (
            <div className="mt-3 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">Prerequisites:</span>{' '}
              {chapter.prerequisites.join(' • ')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
