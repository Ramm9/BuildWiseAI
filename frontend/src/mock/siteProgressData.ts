import type { SiteIssue, SiteProgressReport } from '../types/siteProgress'

export const INITIAL_SITE_REPORTS: SiteProgressReport[] = [
  {
    id: '#SRP-308',
    projectId: '#PRJ-1042',
    reportDate: '2026-12-12',
    preparedById: 'tm-1',
    workCompleted:
      'Completed Tower A vertical fire riser manifold pressure testing up to 14 bar and inspected Terrace B waterproofing primer coats across gridlines A1–D6.',
    workPlannedNextDay:
      'Complete Tower B pressure gauge calibration, lay second screed layer on Tower B terrace, and start laser level alignment on 9th floor UPVC frames.',
    issuesOrDelays:
      'Minor two-hour hoist maintenance downtime during morning material shift; structural crew reallocated to staircase finishing without slippage.',
    observationsSummary:
      'Concrete moisture readings within permissible threshold (< 4.5%) ahead of waterproofing membrane torching.',
    observations: [
      {
        id: 'obs-308-1',
        summary: 'Fire riser pressure held steady at 14 bar across 120 minutes.',
        category: 'Inspection',
        recordedBy: 'Arjun Mehta',
        recordedAt: '12 Dec 2026 · 04:30 PM',
      },
      {
        id: 'obs-308-2',
        summary: 'Terrace substrate moisture verified dry before primer coat.',
        category: 'Quality',
        recordedBy: 'Divya Sharma',
        recordedAt: '12 Dec 2026 · 11:15 AM',
      },
    ],
    reportedProgress: 68,
    relatedTaskIds: ['#TSK-201', '#TSK-202'],
    photos: [
      {
        id: 'pho-308-1',
        url: '/images/Home & Sky.jpeg',
        fileName: 'tower-a-b-elevation-evening.jpeg',
        caption: 'Towers A & B superstructure elevation after external masonry lift check',
        uploadedAt: '12 Dec 2026',
        sizeBytes: 428000,
        mimeType: 'image/jpeg',
      },
      {
        id: 'pho-308-2',
        url: '/images/Modern Luxury Apartment Living in Jaipur.jpeg',
        fileName: 'facade-sample-bay-finishing.jpeg',
        caption: 'Completed UPVC glazing sample bay & exterior cladding test zone',
        uploadedAt: '12 Dec 2026',
        sizeBytes: 392000,
        mimeType: 'image/jpeg',
      },
    ],
  },
  {
    id: '#SRP-307',
    projectId: '#PRJ-1039',
    reportDate: '2026-12-11',
    preparedById: 'tm-2',
    workCompleted:
      'Conducted pull-out tensile verification on 12th-floor facade anchor brackets and cast two chiller inertia plinth bases in utility mezzanine.',
    workPlannedNextDay:
      'Inspect vibration isolation spring mounts on chiller Room B and review anodized aluminum mullion batch delivery at Bandra West gate.',
    issuesOrDelays:
      'Extrusion anodized sample lot held pending curtain-wall thickness micrometry clearance; escalated to facade vendor.',
    observationsSummary:
      'Anchor torque logs passed 100% of required pull-out capacity with zero concrete spalling around sleeve bolts.',
    observations: [
      {
        id: 'obs-307-1',
        summary: 'Chiller inertia plinth concrete slump measured at 110 mm on pour.',
        category: 'Quality',
        recordedBy: 'Priya Nair',
        recordedAt: '11 Dec 2026 · 05:10 PM',
      },
    ],
    reportedProgress: 52,
    relatedTaskIds: ['#TSK-204', '#TSK-205', '#TSK-206'],
    photos: [
      {
        id: 'pho-307-1',
        url: '/images/buildwise-ai-landing-hero-4k.png',
        fileName: 'skyline-glazing-mep-integration.png',
        caption: 'Curtain wall structural framing and utility BIM riser verification',
        uploadedAt: '11 Dec 2026',
        sizeBytes: 512000,
        mimeType: 'image/png',
      },
    ],
  },
  {
    id: '#SRP-306',
    projectId: '#PRJ-1035',
    reportDate: '2026-12-10',
    preparedById: 'tm-3',
    workCompleted:
      'Completed Italian marble dry-lay inspection for Villas 1–10 living zones and finished parapet coping plastering across Cluster B.',
    workPlannedNextDay:
      'Start epoxy resin grouting in Villas 11–16 foyer areas and conduct slope gradient water-flow test on courtyard patios.',
    issuesOrDelays:
      'No critical field delays; intermittent afternoon drizzle delayed external grit blast washing by 90 minutes.',
    observationsSummary:
      'Zero hollow-sound voids flagged during rubber-mallet sounding checks across tiled sample rooms.',
    observations: [
      {
        id: 'obs-306-1',
        summary: 'Light afternoon drizzle paused exterior facade wash briefly.',
        category: 'Weather',
        recordedBy: 'Karthik Reddy',
        recordedAt: '10 Dec 2026 · 03:45 PM',
      },
    ],
    reportedProgress: 74,
    relatedTaskIds: ['#TSK-214', '#TSK-215'],
    photos: [
      {
        id: 'pho-306-1',
        url: '/images/construction company build a new house building Background.jpeg',
        fileName: 'sunrise-villas-roof-framing.jpeg',
        caption: 'Cluster B villa pitched timber and masonry envelope progress',
        uploadedAt: '10 Dec 2026',
        sizeBytes: 365000,
        mimeType: 'image/jpeg',
      },
    ],
  },
  {
    id: '#SRP-305',
    projectId: '#PRJ-1031',
    reportDate: '2026-12-09',
    preparedById: 'tm-4',
    workCompleted:
      'Completed mechanical coupler tensile testing across 24 podium Deck B3 splice joints and logged basement Zone B2 post-tension sheath continuity checks.',
    workPlannedNextDay:
      'Prepare hydraulic mono-strand stressing jacks for Zone B2 tendons and complete shotcrete soil-nail audit along East retaining wall.',
    issuesOrDelays:
      'Dewatering sump pump #2 tripped due to silt intake near East excavation trench; standby pump engaged immediately.',
    observationsSummary:
      'Rebar spacing tolerances and cover blocks inspected strictly at 40 mm bottom cover prior to deck shutter closure.',
    observations: [
      {
        id: 'obs-305-1',
        summary: 'Dewatering sump inlet cleared and screen mesh reinforced.',
        category: 'Safety',
        recordedBy: 'Rohan Kulkarni',
        recordedAt: '09 Dec 2026 · 06:00 PM',
      },
    ],
    reportedProgress: 31,
    relatedTaskIds: ['#TSK-207', '#TSK-208', '#TSK-209'],
    photos: [
      {
        id: 'pho-305-1',
        url: '/images/Top Sustainability and ESG Consulting Firm in UAE for Corporate ESG Excellence.jpeg',
        fileName: 'metro-tech-structural-core.jpeg',
        caption: 'Podium Deck B3 structural steel & formwork staging inspection',
        uploadedAt: '09 Dec 2026',
        sizeBytes: 410000,
        mimeType: 'image/jpeg',
      },
    ],
  },
  {
    id: '#SRP-304',
    projectId: '#PRJ-1045',
    reportDate: '2026-12-08',
    preparedById: 'tm-6',
    workCompleted:
      'Completed torque-wrench tightness audits on Bay 2 PEB rafters along Gridlines C–F and poured 420 sqm of laser-screeded industrial floor slab.',
    workPlannedNextDay:
      'Saw-cut control contraction joints at 6m centers on freshly cured Bay 2 slab and install dock-leveller edge angles.',
    issuesOrDelays:
      'No schedule delay; trailer unloading slot rescheduled from 07:30 AM to 09:00 AM due to highway weighbridge queue.',
    observationsSummary:
      'FM2 flatness tolerance gauge readings passed across all Bay 1 and Bay 2 laser-screeded strips.',
    observations: [
      {
        id: 'obs-304-1',
        summary: 'Saw-cutting crew mobilized with diamond blades ahead of thermal shrinkage window.',
        category: 'Logistics',
        recordedBy: 'Vikram Desai',
        recordedAt: '08 Dec 2026 · 05:20 PM',
      },
    ],
    reportedProgress: 44,
    relatedTaskIds: ['#TSK-210', '#TSK-211'],
    photos: [],
  },
  {
    id: '#SRP-303',
    projectId: '#PRJ-1042',
    reportDate: '2026-12-05',
    preparedById: 'tm-8',
    workCompleted:
      'Installed vertical riser pressure manifolds across Levels 1–10 in Tower A and cleared corridor safety barricades for glazing crew movement.',
    workPlannedNextDay:
      'Begin hydro-testing vertical mains at 14 bar pressure and inspect guardrail anchor pins at double-height podium.',
    issuesOrDelays:
      'Two pressure gauges failed morning bench calibration; replacement certified gauges issued from site store.',
    observationsSummary:
      'Daily toolbox safety briefing logged 100% harness compliance for shaft platform crews.',
    observations: [
      {
        id: 'obs-303-1',
        summary: 'Shaft guardrail toe-boards secured across all active riser cutouts.',
        category: 'Safety',
        recordedBy: 'Divya Sharma',
        recordedAt: '05 Dec 2026 · 04:05 PM',
      },
    ],
    reportedProgress: 64,
    relatedTaskIds: ['#TSK-201'],
    photos: [],
  },
  {
    id: '#SRP-301',
    projectId: '#PRJ-1048',
    reportDate: '2026-12-04',
    preparedById: 'tm-7',
    workCompleted:
      'Finalized north concourse perimeter safety hoarding erection, floodlight pole earthing pits, and survey benchmark pillars.',
    workPlannedNextDay:
      'Conduct BIM-MEP clash closure workshop with structural architect and mark skybridge pier pile cap centerlines.',
    issuesOrDelays:
      'Awaiting final traffic marshal clearance from municipal wing for gate #2 night delivery hours.',
    observationsSummary:
      'Geotechnical borehole logs verified across all north concourse piers with zero soft-pocket anomalies.',
    observations: [
      {
        id: 'obs-301-1',
        summary: 'LED perimeter gate floodlights tested at 22 lux ambient threshold.',
        category: 'Inspection',
        recordedBy: 'Ananya Rao',
        recordedAt: '04 Dec 2026 · 05:50 PM',
      },
    ],
    reportedProgress: 14,
    relatedTaskIds: ['#TSK-212', '#TSK-213'],
    photos: [
      {
        id: 'pho-301-1',
        url: '/images/_ (2).jpeg',
        fileName: 'crestview-concourse-hoarding.jpeg',
        caption: 'North concourse perimeter mobilization and steel staging zone',
        uploadedAt: '04 Dec 2026',
        sizeBytes: 348000,
        mimeType: 'image/jpeg',
      },
    ],
  },
]

export const INITIAL_SITE_ISSUES: SiteIssue[] = [
  {
    id: '#ISS-401',
    title: 'Anodized facade mullion micron tolerance mismatch on Lot #4',
    projectId: '#PRJ-1039',
    description:
      'Incoming anodized aluminum extrusions measured 18 microns vs specified 25-micron coastal specification; installation on South Wing elevation paused pending vendor replacement.',
    reportedDate: '2026-12-11',
    reportedById: 'tm-10',
    severity: 'High',
    status: 'Open',
    assignedMemberId: 'tm-2',
    resolutionNotes: 'Expedited lab spectroscopy verification requested with extrusion fabricator.',
    relatedReportId: '#SRP-307',
  },
  {
    id: '#ISS-402',
    title: 'Basement Zone B2 dewatering sump silt blockage during heavy seepage',
    projectId: '#PRJ-1031',
    description:
      'Subsoil seepage near East rock anchor wall clogged primary sump strainer #2, raising trench water level 120 mm before standby pump activated.',
    reportedDate: '2026-12-09',
    reportedById: 'tm-4',
    severity: 'High',
    status: 'In Progress',
    assignedMemberId: 'tm-9',
    resolutionNotes: 'Dual silt-trap basket fabricated; installing automated float alarm sensor.',
    relatedReportId: '#SRP-305',
  },
  {
    id: '#ISS-403',
    title: 'Tower B materials hoist drive relay thermal trip',
    projectId: '#PRJ-1042',
    description:
      'Passenger/material hoist VFD relay tripped intermittently during peak morning concrete block lift, pausing vertical haulage for 2 hours.',
    reportedDate: '2026-12-12',
    reportedById: 'tm-1',
    severity: 'Medium',
    status: 'In Progress',
    assignedMemberId: 'tm-8',
    resolutionNotes: 'OEM technician replaced thermal contactor; load-tested up to 1.5 tonnes.',
    relatedReportId: '#SRP-308',
  },
  {
    id: '#ISS-404',
    title: 'Gate #2 night haulage slot pending municipal traffic approval',
    projectId: '#PRJ-1048',
    description:
      'Precast girder delivery trailers require extended 11:00 PM–05:00 AM traffic marshal corridor clearance at Hebbal flyover service lane.',
    reportedDate: '2026-12-04',
    reportedById: 'tm-7',
    severity: 'Medium',
    status: 'Open',
    assignedMemberId: 'tm-7',
    resolutionNotes: 'Submitted revised marshaling layout to traffic inspector.',
    relatedReportId: '#SRP-301',
  },
  {
    id: '#ISS-405',
    title: 'Bay 2 dock-leveller edge angle temporary storage obstruction',
    projectId: '#PRJ-1045',
    description:
      'Galvanized steel curb angles staged across Bay 2 concrete saw-cut corridor delayed grinder entry by 45 minutes.',
    reportedDate: '2026-12-08',
    reportedById: 'tm-6',
    severity: 'Low',
    status: 'Resolved',
    assignedMemberId: 'tm-6',
    resolutionNotes: 'Materials shifted to designated steel laydown Yard C prior to curing cut.',
    relatedReportId: '#SRP-304',
  },
  {
    id: '#ISS-406',
    title: 'Villas 14–16 courtyard patio weep-hole slope adjustment',
    projectId: '#PRJ-1035',
    description:
      'Localized 8 mm rain puddle observed beside Villa 15 planter curb; tile screed gradient needs local re-leveling before grouting.',
    reportedDate: '2026-12-10',
    reportedById: 'tm-3',
    severity: 'Low',
    status: 'Open',
    assignedMemberId: 'tm-3',
    resolutionNotes: 'Scheduled screed feathering ahead of epoxy grout team.',
    relatedReportId: '#SRP-306',
  },
]
