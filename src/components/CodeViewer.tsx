import React, { useMemo, useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import { Copy, Check, FileCode2, ExternalLink } from 'lucide-react'
import { SOURCE_FILES } from '../data/sourceFiles'

interface CodeViewerProps {
  filePath: string
  startLine?: number
  endLine?: number
  highlightLines?: [number, number]
  title?: string
  maxHeight?: string
  onOpenFullFile?: (filePath: string, highlightLines?: [number, number]) => void
}

export const CodeViewer: React.FC<CodeViewerProps> = ({
  filePath,
  startLine,
  endLine,
  highlightLines,
  title,
  maxHeight = '440px',
  onOpenFullFile,
}) => {
  const [copied, setCopied] = useState(false)

  const rawContent = SOURCE_FILES[filePath]
  const language = useMemo(() => {
    if (filePath.endsWith('.py')) return 'python'
    if (filePath.endsWith('.md')) return 'markdown'
    if (filePath.endsWith('.toml') || filePath.endsWith('.txt') || filePath.endsWith('.env.example')) return 'bash'
    return 'python'
  }, [filePath])

  const { slicedCode, firstLineNumber } = useMemo(() => {
    if (!rawContent) {
      return { slicedCode: `# File not found in snapshot: ${filePath}`, firstLineNumber: 1 }
    }
    const lines = rawContent.split('\n')
    const start = Math.max(1, startLine ?? 1)
    const end = Math.min(lines.length, endLine ?? lines.length)
    return {
      slicedCode: lines.slice(start - 1, end).join('\n'),
      firstLineNumber: start,
    }
  }, [rawContent, startLine, endLine, filePath])

  const handleCopy = () => {
    navigator.clipboard.writeText(slicedCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-[#080e1c] overflow-hidden shadow-lg">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0d1629] border-b border-slate-800/80">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="font-mono text-xs text-cyan-300 truncate">{title || filePath}</span>
          {(startLine || endLine) && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
              L{firstLineNumber}–L{firstLineNumber + slicedCode.split('\n').length - 1}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onOpenFullFile && (
            <button
              onClick={() => onOpenFullFile(filePath, highlightLines)}
              className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/30 transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Full File
            </button>
          )}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <div className="overflow-auto text-[12.5px] leading-relaxed" style={{ maxHeight }}>
        <Highlight theme={themes.nightOwl} code={slicedCode} language={language}>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`${className} p-3 m-0 bg-transparent!`}
              style={{ ...style, background: 'transparent' }}
            >
              {tokens.map((line, i) => {
                const actualLine = firstLineNumber + i
                const isHighlighted =
                  highlightLines &&
                  actualLine >= highlightLines[0] &&
                  actualLine <= highlightLines[1]
                const lineProps = getLineProps({ line })
                return (
                  <div
                    key={actualLine}
                    {...lineProps}
                    className={`flex px-2 -mx-2 rounded ${
                      isHighlighted
                        ? 'bg-cyan-500/15 border-l-2 border-cyan-400'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <span
                      className={`select-none w-10 pr-3 text-right font-mono text-[11px] shrink-0 ${
                        isHighlighted ? 'text-cyan-300 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      {actualLine}
                    </span>
                    <span className="flex-1 whitespace-pre">
                      {line.map((token, key) => (
                        <span key={key} {...getTokenProps({ token })} />
                      ))}
                    </span>
                  </div>
                )
              })}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  )
}
