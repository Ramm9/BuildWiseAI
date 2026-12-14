import { Sparkles } from 'lucide-react'

export function AIAssistantWidget() {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#215DE9] via-[#1E53D3] to-[#163FA8] p-4 text-white shadow-[0_16px_36px_rgba(33,93,233,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_rgba(33,93,233,0.38)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-[#FECE0A]" />
          </span>
          <p className="text-sm font-semibold">AI Assistant</p>
        </div>
        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white/90">
          Demo
        </span>
      </div>

      <div className="mt-3 space-y-2.5 text-xs">
        <div className="rounded-xl bg-white/15 px-3 py-2 text-white/95 backdrop-blur-sm">
          &ldquo;What are the current project risks?&rdquo;
        </div>
        <div className="rounded-xl bg-white px-3 py-2.5 text-[#14213D] shadow-sm">
          <p className="leading-relaxed">
            Two milestones are approaching their deadlines. Review the pending
            foundation and material delivery tasks.
          </p>
        </div>
      </div>
    </div>
  )
}
