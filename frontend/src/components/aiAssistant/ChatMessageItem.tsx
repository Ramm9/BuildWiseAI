import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  FileWarning,
  FolderPlus,
  Info,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type {
  AssistantMessageBlock,
  ChatMessage,
  MessageFeedback,
} from '../../types/aiAssistant'
import { SUGGESTED_QUESTIONS } from '../../mock/aiAssistantData'
import { formatAssistantResponseForCopy } from './aiDemoResponder'
import { SourceCitationsList } from './SourceCitationsList'

interface ChatMessageItemProps {
  message: ChatMessage
  onOpenSource: (documentId: string) => void
  onRegenerate: (assistantMessageId: string) => void
  onRetry: (assistantMessageId: string, prompt: string) => void
  onFeedback: (assistantMessageId: string, feedback: MessageFeedback) => void
  onQuickPrompt: (prompt: string) => void
  onOpenContextPanel: () => void
  onNavigateDocuments: () => void
  disableRegenerate?: boolean
}

function renderMessageBlock(block: AssistantMessageBlock, index: number) {
  if (block.type === 'heading') {
    return (
      <h4
        key={index}
        className="text-sm font-semibold tracking-tight text-[#17213D] sm:text-[15px]"
      >
        {block.text}
      </h4>
    )
  }

  if (block.type === 'paragraph') {
    return (
      <p key={index} className="text-[13px] leading-relaxed text-[#334155]">
        {block.text}
      </p>
    )
  }

  if (block.type === 'list') {
    return (
      <ul key={index} className="space-y-1.5 pl-4 text-[13px] text-[#334155]">
        {block.items.map((item, itemIdx) => (
          <li key={itemIdx} className="list-disc leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      key={index}
      className="overflow-x-auto rounded-xl border border-[#DCCFFF]/65 bg-white/95"
    >
      <table className="w-full min-w-[380px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[#DCCFFF]/60 bg-[#EDE7FF]/55 text-[10px] font-semibold uppercase tracking-wide text-[#667085]">
            {block.headers.map((header, colIdx) => (
              <th key={colIdx} className="px-3.5 py-2.5">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDE7FF]">
          {block.rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-[#F4F0FF]/55">
              {row.map((cell, cellIdx) => (
                <td
                  key={cellIdx}
                  className={`px-3.5 py-2.5 ${
                    cellIdx === 0
                      ? 'font-medium text-[#17213D]'
                      : 'text-[#667085]'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ChatMessageItem({
  message,
  onOpenSource,
  onRegenerate,
  onRetry,
  onFeedback,
  onQuickPrompt,
  onOpenContextPanel,
  onNavigateDocuments,
  disableRegenerate = false,
}: ChatMessageItemProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-[85%] flex-col items-end gap-1 sm:max-w-[78%] lg:max-w-[72%]">
          <div className="flex items-start gap-2.5 rounded-[14px] rounded-br-[4px] bg-gradient-to-br from-[#215DE9] via-[#2A66EE] to-[#467EFB] px-4 py-3 text-[13px] leading-relaxed text-white shadow-[0_8px_22px_rgba(33,93,233,0.18)]">
            <span className="whitespace-pre-wrap break-words">{message.content}</span>
            <User className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-85" />
          </div>
          <span className="px-1 text-[10px] text-[#667085]">
            {message.timestamp}
          </span>
        </div>
      </div>
    )
  }

  const handleCopy = async () => {
    const text = formatAssistantResponseForCopy(
      message.content,
      message.response,
    )
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex justify-start">
      <div className="ai-assistant-card w-full rounded-[16px] rounded-tl-[4px] p-4 sm:p-5">
        {/* Assistant Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCCFFF]/55 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DCCFFF]/70 bg-gradient-to-br from-[#EAF2FF] to-[#EDE7FF] text-[#215DE9]">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <span className="text-xs font-semibold text-[#17213D] sm:text-[13px]">
                BuildWise AI Assistant
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DCCFFF] bg-[#EDE7FF]/85 px-2.5 py-0.5 text-[10px] font-medium text-[#4338CA]">
              <Sparkles className="h-2.5 w-2.5 text-[#215DE9]" />
              <span>Demo Mode</span>
            </span>
          </div>

          <span className="text-[10px] text-[#667085]">{message.timestamp}</span>
        </div>

        {/* Loading State */}
        {message.isLoading ? (
          <div className="flex items-center gap-2.5 py-4 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#215DE9]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#215DE9] [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#215DE9] [animation-delay:240ms]" />
            </span>
            <span>Preparing deterministic Demo Mode preview...</span>
          </div>
        ) : message.errorMessage ? (
          /* Error State with Retry Interface */
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div className="min-w-0 flex-1 space-y-2">
                <p className="font-semibold text-red-900">
                  Preview Error State
                </p>
                <p className="leading-relaxed text-red-700">
                  {message.errorMessage}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onRetry(
                        message.id,
                        message.response?.retryPrompt ||
                          'Summarize my construction project.',
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : message.response ? (
          /* Response Content & State Notices */
          <div className="mt-3 space-y-3">
            {message.response.responseState === 'no-documents-selected' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FECE0A]/60 bg-[#FECE0A]/15 px-3 py-2 text-[11px] text-amber-950">
                <span className="flex items-center gap-1.5">
                  <FileWarning className="h-3.5 w-3.5 shrink-0 text-amber-800" />
                  <span>{message.response.demoNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenContextPanel}
                  className="cursor-pointer rounded-lg border border-amber-900/20 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#18213B] hover:bg-[#F7F9FF]"
                >
                  Select Documents
                </button>
              </div>
            )}

            {message.response.responseState === 'no-documents-available' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-2 text-[11px] text-[#64748B]">
                <span className="flex items-center gap-1.5">
                  <FolderPlus className="h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                  <span>{message.response.demoNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={onNavigateDocuments}
                  className="cursor-pointer rounded-lg border border-[#AFC5FF] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#215DE9] hover:bg-[#F0F4FF]"
                >
                  Open Documents
                </button>
              </div>
            )}

            {(message.response.responseState === 'backend-pending' ||
              message.response.responseState === 'demo-unavailable') && (
              <div className="flex items-start gap-2 rounded-xl border border-[#AFC5FF]/60 bg-[#EAF2FF]/75 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#667085]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <span>{message.response.demoNotice}</span>
              </div>
            )}

            {/* Structured Blocks */}
            <div className="space-y-2.5">
              {message.response.blocks.map((block, idx) =>
                renderMessageBlock(block, idx),
              )}
            </div>

            {message.response.responseState === 'demo-unavailable' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_QUESTIONS.slice(0, 4).map((sq) => (
                  <button
                    key={sq.id}
                    type="button"
                    onClick={() => onQuickPrompt(sq.question)}
                    className="cursor-pointer rounded-lg border border-[#AFC5FF]/70 bg-[#F0F4FF]/70 px-2.5 py-1 text-[11px] font-medium text-[#215DE9] hover:bg-[#F0F4FF]"
                  >
                    {sq.question}
                  </button>
                ))}
              </div>
            )}

            {/* Citations */}
            <SourceCitationsList
              citations={message.response.citations}
              onOpenSource={onOpenSource}
            />

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCCFFF]/55 pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DCCFFF]/70 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#667085] hover:border-[#AFC5FF] hover:bg-[#EAF2FF]/70 hover:text-[#17213D]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={disableRegenerate}
                  onClick={() => onRegenerate(message.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DCCFFF]/70 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#667085] hover:border-[#AFC5FF] hover:bg-[#EAF2FF]/70 hover:text-[#17213D] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Regenerate</span>
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-pressed={message.feedback === 'helpful'}
                  aria-label="Mark response helpful"
                  onClick={() =>
                    onFeedback(
                      message.id,
                      message.feedback === 'helpful' ? null : 'helpful',
                    )
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    message.feedback === 'helpful'
                      ? 'border-[#63D2A1]/60 bg-[#63D2A1]/20 text-emerald-800'
                      : 'border-[#DCCFFF]/70 bg-white/90 text-[#667085] hover:border-[#AFC5FF] hover:bg-[#EAF2FF]/70 hover:text-[#17213D]'
                  }`}
                >
                  <ThumbsUp className="h-3 w-3" />
                  <span>Helpful</span>
                </button>

                <button
                  type="button"
                  aria-pressed={message.feedback === 'not-helpful'}
                  aria-label="Mark response not helpful"
                  onClick={() =>
                    onFeedback(
                      message.id,
                      message.feedback === 'not-helpful' ? null : 'not-helpful',
                    )
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    message.feedback === 'not-helpful'
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : 'border-[#DCCFFF]/70 bg-white/90 text-[#667085] hover:border-[#AFC5FF] hover:bg-[#EAF2FF]/70 hover:text-[#17213D]'
                  }`}
                >
                  <ThumbsDown className="h-3 w-3" />
                  <span>Not Helpful</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#334155]">{message.content}</p>
        )}
      </div>
    </div>
  )
}
