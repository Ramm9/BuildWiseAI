import type {
  AppearancePreferences,
  CompanySettings,
  Notification,
  NotificationPreferences,
  NotificationType,
  UserProfileSettings,
} from '../types/notifications'

export const ALL_NOTIFICATION_TYPES: readonly NotificationType[] = [
  'Project Updates',
  'Task Assignments',
  'Task Deadline Reminders',
  'Overdue Tasks',
  'Budget Alerts',
  'Low-Stock Alerts',
  'Site Issues',
  'Site Progress Updates',
  'Document Updates',
  'Team Assignments',
]

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  categories: {
    'Project Updates': true,
    'Task Assignments': true,
    'Task Deadline Reminders': true,
    'Overdue Tasks': true,
    'Budget Alerts': true,
    'Low-Stock Alerts': true,
    'Site Issues': true,
    'Site Progress Updates': true,
    'Document Updates': true,
    'Team Assignments': true,
  },
  frequency: 'Immediately',
}

export const INITIAL_USER_PROFILE_SETTINGS: UserProfileSettings = {
  fullName: 'Arjun Verma',
  email: 'arjun.verma@buildwiseai.in',
  phone: '+91 98201 44210',
  jobRole: 'Project Director',
  avatarInitials: 'AV',
  profileImageUrl: '',
  showGreetingName: true,
  showRoleInMenu: true,
}

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'BuildWise Infrastructure Pvt. Ltd.',
  companyEmail: 'operations@buildwiseinfra.in',
  contactNumber: '+91 80412 88900',
  officeAddress: '14th Floor, Prestige Tech Meridian, MG Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  country: 'India',
  website: 'https://buildwiseai.in',
}

export const INITIAL_APPEARANCE_PREFERENCES: AppearancePreferences = {
  density: 'comfortable',
  sidebarCollapsed: false,
  reducedMotion: 'system',
}

export const INITIAL_CANONICAL_NOTIFICATIONS: Notification[] = [
  {
    id: '#NTF-101',
    title: 'Overdue Task · Anodized Mullion Clearance',
    description:
      'Curtain wall batch micrometry review (#TSK-205) for Skyline Towers is past its due date and remains In Progress.',
    type: 'Overdue Tasks',
    projectId: '#PRJ-1039',
    createdAt: '2026-12-13',
    displayTime: '12m ago · 13 Dec 2026',
    readStatus: 'unread',
    targetRoute: '/app/tasks',
    targetEntityId: '#TSK-205',
    eventKey: 'overdue-task-#TSK-205',
  },
  {
    id: '#NTF-102',
    title: 'Low-Stock Alert · M40 Ready-Mix Admixture',
    description:
      'Available site stock at Skyline Towers dropped near reorder threshold; procurement restock advised.',
    type: 'Low-Stock Alerts',
    projectId: '#PRJ-1039',
    createdAt: '2026-12-13',
    displayTime: '38m ago · 13 Dec 2026',
    readStatus: 'unread',
    targetRoute: '/app/materials',
    targetEntityId: '#MAT-404',
    eventKey: 'low-stock-init-#MAT-404',
  },
  {
    id: '#NTF-103',
    title: 'High Severity Site Issue · Facade Extrusion Hold',
    description:
      'Extruded aluminum sample lot held pending thickness gauge audit at Bandra West site (#ISS-402).',
    type: 'Site Issues',
    projectId: '#PRJ-1039',
    createdAt: '2026-12-12',
    displayTime: '1h ago · 12 Dec 2026',
    readStatus: 'unread',
    targetRoute: '/app/site-progress',
    targetEntityId: '#ISS-402',
    eventKey: 'site-issue-#ISS-402',
  },
  {
    id: '#NTF-104',
    title: 'Daily Site Report Submitted · Green Valley (#SRP-308)',
    description:
      'Arjun Mehta logged 68% field-reported progress after completing 14-bar fire riser manifold testing.',
    type: 'Site Progress Updates',
    projectId: '#PRJ-1042',
    createdAt: '2026-12-12',
    displayTime: '3h ago · 12 Dec 2026',
    readStatus: 'unread',
    targetRoute: '/app/site-progress',
    targetEntityId: '#SRP-308',
    eventKey: 'site-report-#SRP-308',
  },
  {
    id: '#NTF-105',
    title: 'Document Updated · Curtain Wall & MEP Drawing v2.0',
    description:
      'Towers A & B Curtain Wall & MEP Coordination Drawing (#DOC-502) updated with anchor bracket tolerances.',
    type: 'Document Updates',
    projectId: '#PRJ-1039',
    createdAt: '2026-12-11',
    displayTime: '11 Dec 2026 · 04:15 PM',
    readStatus: 'unread',
    targetRoute: '/app/documents',
    targetEntityId: '#DOC-502',
    eventKey: 'doc-update-#DOC-502-v2',
  },
  {
    id: '#NTF-106',
    title: 'Budget Alert · Sunrise Villas Near Utilization Limit',
    description:
      'Sunrise Villas reached 85%+ budget utilization following villa cluster marble finishing expenditure.',
    type: 'Budget Alerts',
    projectId: '#PRJ-1035',
    createdAt: '2026-12-11',
    displayTime: '11 Dec 2026 · 11:40 AM',
    readStatus: 'read',
    targetRoute: '/app/budget',
    targetEntityId: '#PRJ-1035',
    eventKey: 'budget-near-limit-#PRJ-1035',
  },
  {
    id: '#NTF-107',
    title: 'Task Assigned · Terrace Waterproofing Flood Inspection',
    description:
      'Divya Sharma assigned QA flood-test verification task (#TSK-201) on Green Valley Apartments.',
    type: 'Task Assignments',
    projectId: '#PRJ-1042',
    createdAt: '2026-12-10',
    displayTime: '10 Dec 2026 · 02:30 PM',
    readStatus: 'read',
    targetRoute: '/app/tasks',
    targetEntityId: '#TSK-201',
    eventKey: 'task-assign-#TSK-201',
  },
  {
    id: '#NTF-108',
    title: 'Upcoming Deadline · Structural Drawing BIM Sign-off',
    description:
      'Milestone target date (26 Dec 2026) approaching for Crestview Civic Transit Hub concourse trusses.',
    type: 'Task Deadline Reminders',
    projectId: '#PRJ-1048',
    createdAt: '2026-12-09',
    displayTime: '09 Dec 2026 · 09:30 AM',
    readStatus: 'read',
    targetRoute: '/app/tasks',
    targetEntityId: 'ms-1048-2',
    eventKey: 'deadline-ms-1048-2',
  },
  {
    id: '#NTF-109',
    title: 'Team Assignment · PEB Inspection Engineer Onboarded',
    description:
      'Siddharth Menon added as Structural Engineer on Riverside Logistics Corridor (#PRJ-1045).',
    type: 'Team Assignments',
    projectId: '#PRJ-1045',
    createdAt: '2026-12-07',
    displayTime: '07 Dec 2026 · 05:10 PM',
    readStatus: 'read',
    targetRoute: '/app/team',
    targetEntityId: '#PRJ-1045',
    eventKey: 'team-assign-#PRJ-1045-tm-4',
  },
  {
    id: '#NTF-110',
    title: 'Project Update · Crestview Hub Utility Corridor Cleared',
    description:
      'Hebbal service road municipal traffic diversion permit recorded under Crestview Civic Transit Hub.',
    type: 'Project Updates',
    projectId: '#PRJ-1048',
    createdAt: '2026-12-05',
    displayTime: '05 Dec 2026 · 11:00 AM',
    readStatus: 'read',
    targetRoute: '/app/projects',
    targetEntityId: '#PRJ-1048',
    eventKey: 'project-update-#PRJ-1048-permit',
  },
]
