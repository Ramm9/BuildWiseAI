import { TrendingUp } from 'lucide-react'

export function ProjectProgressWidget() {
  return (
    <div className="rounded-2xl border border-[#E7ECF3]/90 bg-white/90 p-4 shadow-[0_12px_32px_rgba(20,33,61,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(33,93,233,0.12)]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Project Progress
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[#14213D]">
            Harborview Commercial
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#63D2A1]/20 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-[#63D2A1]" />
          On Track
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold text-[#14213D]">74%</span>
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700">
            <TrendingUp className="h-3 w-3 text-[#63D2A1]" />
            +6.4%
          </span>
        </div>
        <svg
          width="72"
          height="26"
          viewBox="0 0 72 26"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 22C12 20 18 14 28 15C38 16 44 8 54 9C61 9.5 66 5 70 3"
            stroke="#215DE9"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="70" cy="3" r="2.5" fill="#63D2A1" />
        </svg>
      </div>

      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F4F8FF]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#215DE9] to-[#63D2A1]"
          style={{ width: '74%' }}
        />
      </div>
    </div>
  )
}
