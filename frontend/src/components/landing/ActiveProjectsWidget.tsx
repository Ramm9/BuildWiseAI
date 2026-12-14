const BAR_HEIGHTS = [42, 68, 54, 86, 62, 92, 76]

export function ActiveProjectsWidget() {
  return (
    <div className="rounded-2xl border border-[#E7ECF3]/90 bg-white/90 p-4 shadow-[0_12px_32px_rgba(20,33,61,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(33,93,233,0.12)]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#64748B]">Active Projects</p>
        <span className="rounded-full bg-[#FECE0A]/25 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
          Preview
        </span>
      </div>

      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold text-[#14213D]">12</p>
          <p className="text-[11px] font-medium text-emerald-700">
            9 on schedule
          </p>
        </div>

        <div className="flex h-11 items-end gap-1.5" aria-hidden="true">
          {BAR_HEIGHTS.map((height, index) => (
            <span
              key={index}
              className={`w-2 rounded-t-sm ${
                index === 5
                  ? 'bg-[#63D2A1]'
                  : index % 2 === 0
                    ? 'bg-[#215DE9]'
                    : 'bg-[#215DE9]/35'
              }`}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
