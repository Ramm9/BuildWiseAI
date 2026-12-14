export function TeamPerformanceWidget() {
  return (
    <div className="rounded-2xl border border-[#E7ECF3]/90 bg-white/90 p-4 shadow-[0_12px_32px_rgba(20,33,61,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(33,93,233,0.12)]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#64748B]">Team Performance</p>
        <span className="rounded-full bg-[#14213D] px-2 py-0.5 text-[10px] font-semibold text-white">
          +14%
        </span>
      </div>

      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-[#14213D]">86%</span>
        <span className="text-xs text-[#64748B]">tasks completed</span>
      </div>

      <div className="mt-3">
        <svg
          className="h-14 w-full"
          viewBox="0 0 200 56"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="perfFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#215DE9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#215DE9" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M4 44C28 40 44 46 68 32C92 18 112 24 136 16C158 9 178 14 196 8V54H4V44Z"
            fill="url(#perfFill)"
          />
          <path
            d="M4 44C28 40 44 46 68 32C92 18 112 24 136 16C158 9 178 14 196 8"
            stroke="#215DE9"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle
            cx="136"
            cy="16"
            r="4.5"
            fill="#63D2A1"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  )
}
