import type { Conversation, SuggestedQuestion } from '../types/aiAssistant'

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'sq-project-summary',
    question: 'Summarize my construction project.',
    shortLabel: 'Project Overview',
    description: 'Progress, tasks completed, site schedule, and manager ownership.',
  },
  {
    id: 'sq-milestones',
    question: 'What are the upcoming project milestones?',
    shortLabel: 'Milestones',
    description: 'Target dates, owners, and task-linked milestone completion.',
  },
  {
    id: 'sq-safety',
    question: 'Explain the safety requirements in my documents.',
    shortLabel: 'Safety Specs',
    description: 'EHS compliance procedures, hydro-testing, and site safety SOPs.',
  },
  {
    id: 'sq-risks',
    question: 'What are the major project risks?',
    shortLabel: 'Project Risks',
    description: 'Overdue activities, delayed milestones, open site issues, and budget watch.',
  },
  {
    id: 'sq-site-progress',
    question: 'Summarize recent site progress.',
    shortLabel: 'Site Progress',
    description: 'Latest daily site logs, reported progress, and open observations.',
  },
  {
    id: 'sq-budget',
    question: "Explain the project's budget status.",
    shortLabel: 'Budget Status',
    description: 'Allocated funds, recorded expenses, remaining balance, and utilization.',
  },
]

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: '#CHAT-101',
    title: 'Green Valley Safety & Hydro-Test Preview',
    createdAt: '2026-12-12',
    updatedAt: '2026-12-12',
    updatedLabel: 'Yesterday · 04:40 PM',
    selectedProjectId: '#PRJ-1042',
    selectedDocumentIds: ['#DOC-504', '#DOC-505', '#DOC-510'],
    hasCustomTitle: true,
    messages: [
      {
        id: 'msg-101-1',
        role: 'user',
        content: 'Explain the safety requirements in my documents.',
        timestamp: '12 Dec 2026 · 04:38 PM',
      },
      {
        id: 'msg-101-2',
        role: 'assistant',
        content:
          'Summary of safety & QA documentation attached for Green Valley Apartments.',
        timestamp: '12 Dec 2026 · 04:39 PM',
        feedback: 'helpful',
        response: {
          responseState: 'backend-pending',
          demoNotice:
            'Frontend Demo Mode: This preview reflects document metadata and task records available in your workspace. Line-by-line PDF passage extraction and RAG citations require Django backend indexing.',
          blocks: [
            {
              type: 'heading',
              text: 'Safety & QA Document Scope — Green Valley Apartments (#PRJ-1042)',
            },
            {
              type: 'paragraph',
              text: 'Based on the structured metadata records currently linked to Green Valley Apartments, two primary safety and QA specification files are tracked in your context:',
            },
            {
              type: 'list',
              items: [
                'High-Elevation Shaft Guardrail & Rigging EHS Method Statement (#DOC-505): Covers double-height podium toe-boards, full-body harness anchor inspections, and daily crew toolbox sign-offs.',
                'Fire Riser Manifold 14-Bar Hydro-Test Procedure Spec (#DOC-504): Details valve manifold test pressure stages, calibrated gauge certification checks, and leak acceptance thresholds.',
                'Towers A & B Facade Sample Glazing Approval Snapshot (#DOC-510): Documents subframe laser-level verification (Ready for Ingestion locally; full visual/text RAG indexing pending backend integration).',
              ],
            },
            {
              type: 'table',
              headers: ['Document', 'Category', 'Frontend Status'],
              rows: [
                [
                  '#DOC-505 · EHS Method Statement',
                  'Safety Documents',
                  'Pending Backend Indexing',
                ],
                [
                  '#DOC-504 · Hydro-Test Spec',
                  'Engineering Documents',
                  'Pending Backend Indexing',
                ],
                [
                  '#DOC-510 · Glazing Approval',
                  'Architectural Drawings',
                  'Ready for Ingestion',
                ],
              ],
            },
          ],
          citations: [
            {
              id: 'cit-101-1',
              documentId: '#DOC-505',
              documentName:
                'High-Elevation Shaft Guardrail & Rigging EHS Method Statement',
              category: 'Safety Documents',
              pageNumber: null,
              excerpt: null,
              isIllustrative: true,
              illustrativeNote:
                'Illustrative metadata citation — Mandatory safety SOP covering podium toe-boards, harness anchors, and daily toolbox sign-offs. Exact PDF passage citations await backend RAG indexing.',
              ragProcessingStatus: 'Pending Backend Indexing',
            },
            {
              id: 'cit-101-2',
              documentId: '#DOC-504',
              documentName: 'Fire Riser Manifold 14-Bar Hydro-Test Procedure Spec',
              category: 'Engineering Documents',
              pageNumber: null,
              excerpt: null,
              isIllustrative: true,
              illustrativeNote:
                'Illustrative metadata citation — MEP QA commissioning protocol detailing 14-bar test stages and gauge certification criteria. DOCX chunk extraction pending Django backend.',
              ragProcessingStatus: 'Pending Backend Indexing',
            },
          ],
        },
      },
    ],
  },
  {
    id: '#CHAT-102',
    title: 'Skyline Towers Risk & Facade Delays',
    createdAt: '2026-12-10',
    updatedAt: '2026-12-10',
    updatedLabel: '10 Dec 2026 · 11:15 AM',
    selectedProjectId: '#PRJ-1039',
    selectedDocumentIds: ['#DOC-502'],
    hasCustomTitle: true,
    messages: [
      {
        id: 'msg-102-1',
        role: 'user',
        content: 'What are the major project risks?',
        timestamp: '10 Dec 2026 · 11:14 AM',
      },
      {
        id: 'msg-102-2',
        role: 'assistant',
        content: 'Deterministic risk summary for Skyline Towers (#PRJ-1039).',
        timestamp: '10 Dec 2026 · 11:15 AM',
        feedback: null,
        response: {
          responseState: 'backend-pending',
          demoNotice:
            'Frontend Demo Mode: Computed deterministically from canonical project status, milestone records, and site report logs.',
          blocks: [
            {
              type: 'heading',
              text: 'Identified Risk Signals — Skyline Towers (#PRJ-1039)',
            },
            {
              type: 'paragraph',
              text: 'Skyline Towers (Bandra West, Mumbai · Manager: Priya Nair) is currently flagged At Risk at 52% overall progress.',
            },
            {
              type: 'list',
              items: [
                'Facade Extrusion Lead Time: Daily site log #SRP-307 flags extruded anodized aluminum mullions held pending thickness micrometry vendor clearance.',
                'Delayed Curtain Wall Milestone: Unitized Curtain Wall Brackets & Mockup milestone (owner: Nikhil Verma) requires schedule recovery monitoring.',
                'Budget Utilization Tracking: ₹1.48 Cr spent against ₹2.60 Cr allocated budget (57% utilized).',
              ],
            },
          ],
          citations: [
            {
              id: 'cit-102-1',
              documentId: '#DOC-502',
              documentName: 'Towers A & B Curtain Wall & MEP Coordination Drawing',
              category: 'Architectural Drawings',
              pageNumber: null,
              excerpt: null,
              isIllustrative: true,
              illustrativeNote:
                'Illustrative metadata citation — Issued-for-Construction glazing mullion section sheets and vertical riser chase layout (v2.0).',
              ragProcessingStatus: 'Ready for Ingestion',
            },
          ],
        },
      },
    ],
  },
  {
    id: '#CHAT-103',
    title: 'Q4 Portfolio Budget Utilization Review',
    createdAt: '2026-11-28',
    updatedAt: '2026-11-28',
    updatedLabel: '28 Nov 2026 · 03:20 PM',
    selectedProjectId: 'ALL',
    selectedDocumentIds: ['#DOC-501', '#DOC-506'],
    hasCustomTitle: true,
    messages: [
      {
        id: 'msg-103-1',
        role: 'user',
        content: "Explain the project's budget status.",
        timestamp: '28 Nov 2026 · 03:19 PM',
      },
      {
        id: 'msg-103-2',
        role: 'assistant',
        content: 'Portfolio-wide budget status overview from canonical project and expense data.',
        timestamp: '28 Nov 2026 · 03:20 PM',
        feedback: null,
        response: {
          responseState: 'backend-pending',
          demoNotice:
            'Frontend Demo Mode: Financial metrics are calculated directly from frontend Budget & Expenses state; linked invoice PDFs require Django backend RAG extraction.',
          blocks: [
            {
              type: 'heading',
              text: 'Portfolio Budget & Expense Overview',
            },
            {
              type: 'paragraph',
              text: 'Across active portfolio records, financial tracking highlights contract baseline commitments alongside running account (RA) bills.',
            },
            {
              type: 'list',
              items: [
                'Crestview Civic Transit Hub (#PRJ-1048): Early-stage spending focused on municipal utility corridor NOC fees and geotechnical surveys.',
                'Riverside Logistics Corridor (#PRJ-1045): PEB steel columns, civil crew billing, and RA Bill #07 form the major expenditure items.',
                'Green Valley Apartments (#PRJ-1042): Twin-tower superstructure and MEP rough-in progress remain actively monitored.',
              ],
            },
          ],
          citations: [
            {
              id: 'cit-103-1',
              documentId: '#DOC-506',
              documentName: 'Bay 2 PEB Steel & Laser-Screed Contractor RA Bill #07',
              category: 'Invoices & Bills',
              pageNumber: null,
              excerpt: null,
              isIllustrative: true,
              illustrativeNote:
                'Illustrative metadata citation — Certified RA billing abstract covering 420 sqm industrial slab pour and portal rafter torque checks.',
              ragProcessingStatus: 'Pending Backend Indexing',
            },
          ],
        },
      },
    ],
  },
]
