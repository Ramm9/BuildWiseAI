import { Building2, Paperclip, Send, Sparkles } from 'lucide-react'
import {
  useEffect,
  useRef,
  type KeyboardEvent,
} from 'react'

interface ChatComposerProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isSending: boolean
  projectLabel: string
  selectedDocumentsCount: number
  onOpenContextPanel: () => void
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  isSending,
  projectLabel,
  selectedDocumentsCount,
  onOpenContextPanel,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const canSend = value.trim().length > 0 && !isSending

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [value])

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (canSend) {
        onSubmit()
      }
    }
  }

  return (
    <div className="shrink-0 border-t border-[#DCCFFF]/60 bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3.5">
      <div className="w-full space-y-2">
        {/* Context attachment chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DCCFFF]/70 bg-[#F4F0FF] px-2.5 py-0.5 font-medium text-[#17213D]">
              <Building2 className="h-3 w-3 text-[#215DE9]" />
              <span className="max-w-[200px] truncate">{projectLabel}</span>
            </span>

            <button
              type="button"
              onClick={onOpenContextPanel}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#AFC5FF]/75 bg-[#EAF2FF] px-2.5 py-0.5 font-medium text-[#215DE9] hover:bg-[#DCEAFF]"
            >
              <Paperclip className="h-3 w-3" />
              <span>
                {selectedDocumentsCount} document
                {selectedDocumentsCount === 1 ? '' : 's'} in context
              </span>
            </button>
          </div>

          <span className="hidden items-center gap-1 text-[10px] font-medium text-[#667085] sm:inline-flex">
            <Sparkles className="h-3 w-3 text-[#215DE9]" />
            <span>Demo Preview Only</span>
          </span>
        </div>

        {/* Input Shell */}
        <div className="ai-composer-shell flex items-end gap-2.5 rounded-[16px] p-2.5 transition-all focus-within:border-[#215DE9] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#215DE9]/15">
          <button
            type="button"
            onClick={onOpenContextPanel}
            title="Attach or select project documents for context"
            aria-label="Select project documents for context"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DCCFFF]/70 bg-white text-[#667085] hover:border-[#215DE9]/50 hover:bg-[#EAF2FF]/60 hover:text-[#215DE9]"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your construction project, milestones, safety docs, risks, site logs, or budget..."
            aria-label="Message BuildWise AI Assistant"
            className="max-h-[140px] min-h-[38px] flex-1 resize-none bg-transparent py-1.5 text-[13px] leading-relaxed text-[#17213D] placeholder:text-[#667085] focus:outline-none"
          />

          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSend}
            aria-label="Send message"
            className="bw-btn-primary inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>

        {/* Keyboard Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-[#667085]">
          <span>
            Press <kbd className="rounded border border-[#DCCFFF]/70 bg-[#F4F0FF] px-1 py-0.5 font-sans text-[#17213D]">Enter</kbd> to send ·{' '}
            <kbd className="rounded border border-[#DCCFFF]/70 bg-[#F4F0FF] px-1 py-0.5 font-sans text-[#17213D]">Shift + Enter</kbd> for new line
          </span>
          <span>Responses use local demo data until Django RAG is connected</span>
        </div>
      </div>
    </div>
  )
}
