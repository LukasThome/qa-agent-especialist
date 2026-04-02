interface ProgressBarProps {
  value: number // 0–100
  label?: string
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value))

  return (
    <div data-testid="progress-bar" className="space-y-1.5">
      {label !== undefined && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#7a9bbc]">{label}</span>
          <span
            data-testid="progress-value"
            className="text-xs font-semibold text-[#00d4ff]"
          >
            {clamped}%
          </span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1a2d45]">
        <div
          data-testid="progress-fill"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-full rounded-full bg-gradient-to-r from-[#00d4ff] to-[#7c3aed] transition-[width] duration-500 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
