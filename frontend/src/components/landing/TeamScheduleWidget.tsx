import { Calendar, Plus } from 'lucide-react'

const SCHEDULE_ITEMS = [
  {
    title: 'Foundation Pour — Zone B',
    assignee: 'Marcus R.',
    initials: 'MR',
    avatarBg: 'bg-[#215DE9]',
    time: 'Today, 08:30',
    tag: 'Structural',
    tagClass: 'bg-[#215DE9]/10 text-[#215DE9]',
  },
  {
    title: 'Steel Truss Inspection',
    assignee: 'Elena K.',
    initials: 'EK',
    avatarBg: 'bg-[#63D2A1]',
    time: 'Thu, 14:00',
    tag: 'Safety',
    tagClass: 'bg-[#63D2A1]/20 text-emerald-800',
  },
]

export function TeamScheduleWidget() {
  return (
    <div className="rounded-2xl border border-[#E7ECF3]/90 bg-white/90 p-4 shadow-[0_12px_32px_rgba(20,33,61,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(33,93,233,0.12)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#215DE9]" />
          <p className="text-sm font-semibold text-[#14213D]">
            Site Team Schedule
          </p>
        </div>
        <span
          className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#E7ECF3] bg-[#F4F8FF] text-[#64748B]"
          aria-hidden="true"
        >
          <Plus className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {SCHEDULE_ITEMS.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-[#E7ECF3]/80 bg-[#F4F8FF]/70 p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-[#14213D]">
                {item.title}
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${item.tagClass}`}
              >
                {item.tag}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
              <div className="flex items-center gap-1.5">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-semibold text-white ${item.avatarBg}`}
                >
                  {item.initials}
                </span>
                <span>{item.assignee}</span>
              </div>
              <span>{item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
