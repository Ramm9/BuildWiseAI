import type {
  BudgetPoint,
  KpiStat,
  MessageItem,
  NotificationItem,
  ProgressBarDatum,
  RecentProject,
} from '../types/dashboard'

export const DASHBOARD_KPI_STATS: KpiStat[] = [
  {
    id: 'active-projects',
    title: 'Active Projects',
    value: '12',
    periodLabel: 'All sites',
    delta: '+18%',
    sparkline: [22, 34, 29, 44, 38, 52, 48],
    strokeColor: '#215DE9',
    highlighted: true,
  },
  {
    id: 'total-budget',
    title: 'Total Budget',
    value: '₹5.2 Cr',
    periodLabel: 'This quarter',
    delta: '+6.4%',
    sparkline: [26, 30, 35, 32, 42, 40, 48],
    strokeColor: '#7C69EF',
  },
  {
    id: 'tasks-completed',
    title: 'Tasks Completed',
    value: '78%',
    periodLabel: 'This month',
    delta: '+9.2%',
    sparkline: [20, 28, 36, 34, 44, 49, 54],
    strokeColor: '#63D2A1',
  },
  {
    id: 'overdue-tasks',
    title: 'Overdue Tasks',
    value: '08',
    periodLabel: 'Needs review',
    delta: '-2 this wk',
    sparkline: [46, 40, 44, 32, 36, 26, 22],
    strokeColor: '#F59E0B',
  },
]

export const PROGRESS_SUMMARY_BY_PERIOD: Record<
  'Weekly' | 'Monthly',
  ProgressBarDatum[]
> = {
  Weekly: [
    { label: 'Mon', completed: 48, inProgress: 16, pending: 8 },
    { label: 'Tue', completed: 38, inProgress: 14, pending: 6 },
    { label: 'Wed', completed: 52, inProgress: 15, pending: 7 },
    { label: 'Thu', completed: 34, inProgress: 12, pending: 5 },
    { label: 'Fri', completed: 56, inProgress: 18, pending: 8 },
    { label: 'Sat', completed: 46, inProgress: 14, pending: 6 },
    { label: 'Sun', completed: 42, inProgress: 12, pending: 5 },
  ],
  Monthly: [
    { label: 'Jan', completed: 54, inProgress: 18, pending: 8 },
    { label: 'Feb', completed: 60, inProgress: 15, pending: 7 },
    { label: 'Mar', completed: 50, inProgress: 20, pending: 9 },
    { label: 'Apr', completed: 68, inProgress: 14, pending: 6 },
    { label: 'May', completed: 64, inProgress: 16, pending: 7 },
    { label: 'Jun', completed: 74, inProgress: 14, pending: 5 },
    { label: 'Jul', completed: 78, inProgress: 12, pending: 4 },
  ],
}

export const BUDGET_OVERVIEW_BY_PERIOD: Record<
  'Weekly' | 'Monthly',
  BudgetPoint[]
> = {
  Weekly: [
    { label: 'Mon', planned: 42, actual: 36, materials: 24 },
    { label: 'Tue', planned: 54, actual: 46, materials: 31 },
    { label: 'Wed', planned: 52, actual: 58, materials: 38 },
    { label: 'Thu', planned: 64, actual: 51, materials: 42 },
    { label: 'Fri', planned: 72, actual: 66, materials: 48 },
    { label: 'Sat', planned: 68, actual: 62, materials: 44 },
    { label: 'Sun', planned: 78, actual: 70, materials: 51 },
  ],
  Monthly: [
    { label: 'Jan', planned: 48, actual: 44, materials: 28 },
    { label: 'Feb', planned: 56, actual: 50, materials: 34 },
    { label: 'Mar', planned: 62, actual: 65, materials: 40 },
    { label: 'Apr', planned: 70, actual: 64, materials: 45 },
    { label: 'May', planned: 76, actual: 72, materials: 50 },
    { label: 'Jun', planned: 82, actual: 77, materials: 54 },
    { label: 'Jul', planned: 88, actual: 81, materials: 58 },
  ],
}

export const RECENT_PROJECTS: RecentProject[] = [
  {
    id: '#PRJ-1042',
    name: 'Green Valley Apartments',
    location: 'Bengaluru, KA',
    manager: 'Arjun Mehta',
    managerInitials: 'AM',
    managerColor: 'bg-[#215DE9] text-white',
    progress: 82,
    status: 'On Track',
    budgetUsed: '₹1.42 Cr / ₹1.75 Cr',
    dueDate: '18 Mar 2027',
  },
  {
    id: '#PRJ-1039',
    name: 'Skyline Towers',
    location: 'Hyderabad, TS',
    manager: 'Priya Nair',
    managerInitials: 'PN',
    managerColor: 'bg-[#63D2A1] text-emerald-950',
    progress: 64,
    status: 'At Risk',
    budgetUsed: '₹1.18 Cr / ₹1.60 Cr',
    dueDate: '04 May 2027',
  },
  {
    id: '#PRJ-1035',
    name: 'Sunrise Villas',
    location: 'Pune, MH',
    manager: 'Rohan Kulkarni',
    managerInitials: 'RK',
    managerColor: 'bg-[#18213B] text-white',
    progress: 100,
    status: 'Completed',
    budgetUsed: '₹92 L / ₹95 L',
    dueDate: '12 Jan 2027',
  },
  {
    id: '#PRJ-1031',
    name: 'Metro Tech Park Phase II',
    location: 'Chennai, TN',
    manager: 'Sneha Iyer',
    managerInitials: 'SI',
    managerColor: 'bg-[#FECE0A] text-amber-950',
    progress: 48,
    status: 'Delayed',
    budgetUsed: '₹76 L / ₹90 L',
    dueDate: '29 Jun 2027',
  },
  {
    id: '#PRJ-1028',
    name: 'Harborview Commercial Hub',
    location: 'Mumbai, MH',
    manager: 'Vikram Rao',
    managerInitials: 'VR',
    managerColor: 'bg-[#215DE9]/85 text-white',
    progress: 74,
    status: 'On Track',
    budgetUsed: '₹94 L / ₹1.20 Cr',
    dueDate: '11 Apr 2027',
  },
]

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Steel rebar shipment delayed',
    detail: 'Skyline Towers supplier revised delivery window by 2 days.',
    time: '12m ago',
    unread: true,
    tone: 'yellow',
  },
  {
    id: 'n2',
    title: 'Slab pour inspection approved',
    detail: 'Green Valley Apartments Block B passed QA checklist.',
    time: '1h ago',
    unread: true,
    tone: 'mint',
  },
  {
    id: 'n3',
    title: 'AI Risk Summary updated',
    detail: '2 upcoming milestones flagged for material coordination.',
    time: '3h ago',
    unread: true,
    tone: 'blue',
  },
  {
    id: 'n4',
    title: 'Monthly budget report ready',
    detail: 'Q4 expenditure reconciliation exported for review.',
    time: 'Yesterday',
    unread: false,
    tone: 'blue',
  },
]

export const INITIAL_MESSAGES: MessageItem[] = [
  {
    id: 'm1',
    sender: 'Arjun Mehta',
    initials: 'AM',
    role: 'Site Lead — Green Valley',
    preview: 'Tower B shuttering crew completed ahead of schedule.',
    time: '10:24 AM',
  },
  {
    id: 'm2',
    sender: 'Priya Nair',
    initials: 'PN',
    role: 'Structural Engineer',
    preview: 'Uploaded revised rebar schedule PDF to Documents.',
    time: '09:15 AM',
  },
]
