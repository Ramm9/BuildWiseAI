import type { DocumentCategory, DocumentProcessingStatus, SupportedDocumentType } from './document'

export type MessageRole = 'user' | 'assistant'

export type MessageFeedback = 'helpful' | 'not-helpful' | null

export type SelectedProjectContext = 'ALL' | string

export type AssistantResponseState =
  | 'success'
  | 'loading'
  | 'error'
  | 'no-documents-selected'
  | 'no-documents-available'
  | 'backend-pending'
  | 'demo-unavailable'

export interface DocumentSource {
  documentId: string
  documentName: string
  projectId: string
  category: DocumentCategory
  fileType: SupportedDocumentType
  ragProcessingStatus: DocumentProcessingStatus
}

export interface SourceCitation {
  id: string
  documentId: string
  documentName: string
  category: DocumentCategory
  pageNumber?: number | null
  excerpt?: string | null
  isIllustrative: boolean
  illustrativeNote?: string
  ragProcessingStatus?: DocumentProcessingStatus
}

export type AssistantMessageBlock =
  | {
      type: 'heading'
      text: string
    }
  | {
      type: 'paragraph'
      text: string
    }
  | {
      type: 'list'
      items: string[]
    }
  | {
      type: 'table'
      headers: string[]
      rows: string[][]
    }

export interface AssistantResponse {
  blocks: AssistantMessageBlock[]
  citations: SourceCitation[]
  responseState: Exclude<AssistantResponseState, 'loading'>
  demoNotice: string
  retryPrompt?: string
}

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: string
  response?: AssistantResponse
  feedback?: MessageFeedback
  isLoading?: boolean
  errorMessage?: string
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  updatedLabel: string
  selectedProjectId: SelectedProjectContext
  selectedDocumentIds: string[]
  messages: ChatMessage[]
  hasCustomTitle?: boolean
}

export interface SuggestedQuestion {
  id: string
  question: string
  shortLabel: string
  description: string
}
