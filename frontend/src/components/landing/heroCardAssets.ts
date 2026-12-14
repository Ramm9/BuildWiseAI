export interface HeroCardAsset {
  id:
    | 'site-team-schedule'
    | 'team-performance'
    | 'team-member-1'
    | 'team-member-2'
    | 'active-projects'
    | 'ai-assistant'
  title: string
  roleBadge: string
  backSummary: string
  filename: string
  src: string
  alt: string
  fit: 'cover' | 'contain'
  surfaceVariant: 'photo' | 'cutout'
  badgeAlign?: 'left' | 'right'
}

const publicImageUrl = (filename: string) =>
  encodeURI(`/images/${filename}`)

export const HERO_CARD_ASSETS: Record<HeroCardAsset['id'], HeroCardAsset> = {
  'site-team-schedule': {
    id: 'site-team-schedule',
    title: 'Structural Framing & Schedule',
    roleBadge: 'Site Schedule',
    backSummary:
      'Coordinate framing sequences, daily inspections, and field milestone handoffs in real time.',
    filename: 'construction company build a new house building Background.jpeg',
    src: publicImageUrl(
      'construction company build a new house building Background.jpeg',
    ),
    alt: 'Architectural timber framing model over construction blueprints and scale ruler',
    fit: 'cover',
    surfaceVariant: 'photo',
  },
  'team-performance': {
    id: 'team-performance',
    title: 'Sustainable Urban Design',
    roleBadge: 'Green & ESG Design',
    backSummary:
      'Track sustainability targets, green-building compliance, and smart energy efficiency across projects.',
    filename:
      'Top Sustainability and ESG Consulting Firm in UAE for Corporate ESG Excellence.jpeg',
    src: publicImageUrl(
      'Top Sustainability and ESG Consulting Firm in UAE for Corporate ESG Excellence.jpeg',
    ),
    alt: 'Sustainable urban architecture with green terraces, solar panels, and wind turbines',
    fit: 'cover',
    surfaceVariant: 'photo',
    badgeAlign: 'right',
  },
  'team-member-1': {
    id: 'team-member-1',
    title: 'BIM & Site Planning',
    roleBadge: 'BIM & Planning',
    backSummary:
      'Unified structural blueprints, BIM models, and engineering specifications in one workspace.',
    filename: 'buildwise-ai-landing-hero-4k.png',
    src: publicImageUrl('buildwise-ai-landing-hero-4k.png'),
    alt: 'Construction blueprints, hard hat, and BIM building engineering overview',
    fit: 'cover',
    surfaceVariant: 'photo',
  },
  'team-member-2': {
    id: 'team-member-2',
    title: 'Active Site Execution',
    roleBadge: 'Site Execution',
    backSummary:
      'Live tower crane operations, daily field progress logs, and crew coordination.',
    filename: '_ (2).jpeg',
    src: publicImageUrl('_ (2).jpeg'),
    alt: 'High-rise construction site with tower cranes at sunset',
    fit: 'cover',
    surfaceVariant: 'photo',
  },
  'active-projects': {
    id: 'active-projects',
    title: 'Residential Developments',
    roleBadge: 'Active Projects',
    backSummary:
      'Track schedule health, budget variance, and delivery readiness across residential communities.',
    filename: 'Home & Sky.jpeg',
    src: publicImageUrl('Home & Sky.jpeg'),
    alt: 'Modern residential construction community under blue sky',
    fit: 'cover',
    surfaceVariant: 'photo',
  },
  'ai-assistant': {
    id: 'ai-assistant',
    title: 'Multi-Tower Portfolio & AI',
    roleBadge: 'AI Insights',
    backSummary:
      'Query contracts, safety manuals, and project risk forecasts across multi-tower developments.',
    filename: 'Modern Luxury Apartment Living in Jaipur.jpeg',
    src: publicImageUrl('Modern Luxury Apartment Living in Jaipur.jpeg'),
    alt: 'Modern multi-tower luxury residential complex with landscaped courtyard',
    fit: 'cover',
    surfaceVariant: 'photo',
  },
}
