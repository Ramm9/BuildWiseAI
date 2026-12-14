import {
  Check,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Conversation } from '../../types/aiAssistant'
import type { Project } from '../../types/project'
import { deriveConversationGroup } from './aiDemoResponder'

interface ConversationHistorySidebarProps {
  conversations: Conversation[]
  activeConversationId: string | null
  searchQuery: string
  todayIso: string
  projects: Project[]
  onSearchChange: (value: string) => void
  onNewChat: () => void
  onSelectConversation: (conversationId: string) => void
  onRenameConversation: (conversationId: string, nextTitle: string) => void
  onRequestDeleteConversation: (conversation: Conversation) => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function ConversationHistorySidebar({
  conversations,
  activeConversationId,
  searchQuery,
  todayIso,
  projects,
  onSearchChange,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onRequestDeleteConversation,
  mobileOpen,
  onCloseMobile,
}: ConversationHistorySidebarProps) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpenId(null)
      }
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpenId(null)
        setRenamingId(null)
      }
    }
    window.document.addEventListener('mousedown', handleOutside)
    window.document.addEventListener('keydown', handleKey)
    return () => {
      window.document.removeEventListener('mousedown', handleOutside)
      window.document.removeEventListener('keydown', handleKey)
    }
  }, [])

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  )

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return conversations
    return conversations.filter((conv) => {
      const projectName =
        conv.selectedProjectId === 'ALL'
          ? 'all projects'
          : (projectMap.get(conv.selectedProjectId)?.name.toLowerCase() ?? '')
      const messageHit = conv.messages.some((m) =>
        m.content.toLowerCase().includes(query),
      )
      return (
        conv.title.toLowerCase().includes(query) ||
        conv.selectedProjectId.toLowerCase().includes(query) ||
        projectName.includes(query) ||
        messageHit
      )
    })
  }, [conversations, projectMap, searchQuery])

  const recentConversations = useMemo(
    () =>
      filteredConversations.filter(
        (conv) => deriveConversationGroup(conv.updatedAt, todayIso) === 'recent',
      ),
    [filteredConversations, todayIso],
  )

  const olderConversations = useMemo(
    () =>
      filteredConversations.filter(
        (conv) => deriveConversationGroup(conv.updatedAt, todayIso) === 'older',
      ),
    [filteredConversations, todayIso],
  )

  const beginRename = (conv: Conversation) => {
    setMenuOpenId(null)
    setRenamingId(conv.id)
    setRenameDraft(conv.title)
  }

  const commitRename = (conversationId: string) => {
    const trimmed = renameDraft.trim()
    if (trimmed) {
      onRenameConversation(conversationId, trimmed)
    }
    setRenamingId(null)
  }

  const renderGroup = (heading: string, items: Conversation[]) => {
    if (items.length === 0) return null
    return (
      <div className="space-y-1.5">
        <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          {heading} ({items.length})
        </p>
        <div className="space-y-1">
          {items.map((conv) => {
            const isActive = conv.id === activeConversationId
            const isRenaming = renamingId === conv.id
            const isMenuOpen = menuOpenId === conv.id
            const projectLabel =
              conv.selectedProjectId === 'ALL'
                ? 'All Projects'
                : (projectMap.get(conv.selectedProjectId)?.name ??
                  conv.selectedProjectId)

            return (
              <div
                key={conv.id}
                className={`group relative rounded-[12px] border transition-colors duration-150 ${
                  isActive
                    ? 'border-[#AFC5FF] bg-gradient-to-r from-[#EAF2FF] to-[#EDE7FF]/85'
                    : 'border-transparent bg-white hover:border-[#DCCFFF]/70 hover:bg-[#F4F0FF]/55'
                }`}
              >
                {isRenaming ? (
                  <div className="p-2">
                    <input
                      type="text"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          commitRename(conv.id)
                        } else if (e.key === 'Escape') {
                          setRenamingId(null)
                        }
                      }}
                      autoFocus
                      aria-label="Rename conversation title"
                      className="bw-input w-full px-2 py-1 text-xs"
                    />
                    <div className="mt-1.5 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setRenamingId(null)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium text-[#64748B] hover:bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => commitRename(conv.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#215DE9] px-2 py-0.5 text-[10px] font-medium text-white hover:bg-[#1A4EC7]"
                      >
                        <Check className="h-3 w-3" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-1.5 p-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id)
                        onCloseMobile()
                      }}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <MessageSquare
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-[#215DE9]' : 'text-[#64748B]'
                          }`}
                        />
                        <p
                          title={conv.title}
                          className={`truncate text-xs font-semibold ${
                            isActive ? 'text-[#215DE9]' : 'text-[#18213B]'
                          }`}
                        >
                          {conv.title}
                        </p>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-[#64748B]">
                        <span className="truncate">{conv.updatedLabel}</span>
                      </div>
                      <p className="mt-1 truncate text-[10px] font-medium text-[#64748B]">
                        {projectLabel}
                      </p>
                    </button>

                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuOpenId((prev) =>
                            prev === conv.id ? null : conv.id,
                          )
                        }}
                        aria-label={`Actions for ${conv.title}`}
                        className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-white hover:text-[#18213B] ${
                          isMenuOpen
                            ? 'bg-white text-[#18213B] opacity-100'
                            : 'opacity-80 group-hover:opacity-100'
                        }`}
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>

                      {isMenuOpen && (
                        <div className="surface-card-elevated absolute right-0 top-7 z-30 w-32 overflow-hidden p-1 text-xs">
                          <button
                            type="button"
                            onClick={() => beginRename(conv)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-[#18213B] hover:bg-[#F0F4FF] hover:text-[#215DE9]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Rename</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null)
                              onRequestDeleteConversation(conv)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderPanelContent = (isDrawer: boolean) => (
    <div
      ref={isDrawer ? undefined : containerRef}
      className="flex h-full flex-col bg-white"
    >
      <div className="shrink-0 space-y-2.5 border-b border-[#E7ECF3] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#18213B]">
            Conversations
          </span>
          {isDrawer && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close conversation history"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onNewChat()
            onCloseMobile()
          }}
          className="bw-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Chat</span>
        </button>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversation history"
            className="bw-input h-8 w-full pl-8 pr-7 text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear conversation search"
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#18213B]"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {filteredConversations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] px-3 py-6 text-center">
            <p className="text-xs font-semibold text-[#18213B]">
              No matching conversations
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              {searchQuery
                ? 'Try another keyword or clear your search filter.'
                : 'Start a new conversation to explore BuildWise AI.'}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="mt-2 cursor-pointer text-[11px] font-semibold text-[#215DE9] hover:underline"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <>
            {renderGroup('Recent Conversations', recentConversations)}
            {renderGroup('Older Conversations', olderConversations)}
          </>
        )}
      </div>
    </div>
  )

  return (
    <>
      <aside
        aria-label="Conversation history"
        className="hidden w-[238px] shrink-0 overflow-hidden border-r border-[#DCCFFF]/55 bg-white/95 lg:block"
      >
        {renderPanelContent(false)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation history drawer"
        >
          <div
            className="fixed inset-0 bg-[#18213B]/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            ref={containerRef}
            className="relative z-10 h-full w-[280px] max-w-[85vw] overflow-hidden border-r border-[#E7ECF3] bg-white shadow-2xl"
          >
            {renderPanelContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
