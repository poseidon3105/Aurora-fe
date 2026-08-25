import React from 'react'

type AuroraLogoProps = {
  compact?: boolean
  tone?: 'brand' | 'light' | 'hero'
  className?: string
  markClassName?: string
}

export const AuroraLogo: React.FC<AuroraLogoProps> = ({ compact = false, tone = 'brand', className = '', markClassName = '' }) => {
  const inverse = tone === 'light' || tone === 'hero'
  const markTone = tone === 'hero'
    ? 'border border-white/30 bg-white/92 shadow-none'
    : inverse ? 'bg-white shadow-sm' : 'border border-[#d8dfef] bg-white shadow-sm'

  return <span className={`inline-flex items-center gap-2 ${className}`.trim()}>
    <span className={`grid h-9 w-9 place-items-center rounded-xl ${markTone} ${markClassName}`.trim()} aria-hidden="true">
      <img src="/images/aurora-logo.png" alt="" className="h-[78%] w-[78%] object-contain" />
    </span>
    {!compact && <span className={`text-lg font-black tracking-tight ${inverse ? 'text-white' : 'text-[#0052cc]'}`}>Aurora</span>}
  </span>
}