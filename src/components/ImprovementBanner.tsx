import React from 'react'
import { AlertTriangle } from 'lucide-react'

interface ImprovementBannerProps {
  title?: string
  children: React.ReactNode
}

export const ImprovementBanner: React.FC<ImprovementBannerProps> = ({
  title = 'RECOMMENDED IMPROVEMENT — NOT CURRENTLY IMPLEMENTED',
  children,
}) => {
  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 my-3">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>{title}</span>
      </div>
      <div className="text-xs md:text-sm text-amber-100/90 leading-relaxed">{children}</div>
    </div>
  )
}
