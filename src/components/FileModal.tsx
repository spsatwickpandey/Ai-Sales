import React from 'react'
import { X } from 'lucide-react'
import { CodeViewer } from '../components/CodeViewer'

interface FileModalProps {
  filePath: string | null
  highlightLines?: [number, number]
  onClose: () => void
}

export const FileModal: React.FC<FileModalProps> = ({ filePath, highlightLines, onClose }) => {
  if (!filePath) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl border border-slate-700 bg-[#080e1c] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-[#0d1629]">
          <div className="text-sm font-semibold text-white font-mono">
            Source Inspector — <span className="text-cyan-300">{filePath}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
            aria-label="Close source viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4">
          <CodeViewer
            filePath={filePath}
            highlightLines={highlightLines}
            maxHeight="72vh"
          />
        </div>
      </div>
    </div>
  )
}
