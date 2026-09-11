import type { FaqAudience } from './faq-content'

export interface VideoGuide {
  id: string
  title: string
  description: string
  url: string
  duration: string
  audience: FaqAudience
}

export const VIDEO_GUIDES: VideoGuide[] = [
  {
    id: 'getting-started',
    title: 'Getting started with HarvestTrack',
    description: 'A quick tour of the dashboard, contacts, and pipeline.',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '1:45',
    audience: 'all',
  },
  {
    id: 'qr-code-guide',
    title: 'Using your QR code in the field',
    description: 'How to share your QR code and follow up on scans.',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '1:20',
    audience: 'all',
  },
  {
    id: 'pipeline-guide',
    title: 'Managing the pipeline',
    description: 'Moving contacts through stages as relationships grow.',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '1:55',
    audience: 'all',
  },
  {
    id: 'care-cadences-guide',
    title: 'Staying on top of follow-up with Care Cadences',
    description: 'How overdue contacts get flagged, and reading the Shepherd Board.',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '1:40',
    audience: 'all',
  },
  {
    id: 'team-guide',
    title: 'Inviting and managing your team',
    description: 'Add members, set permissions, and review activity.',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '1:30',
    audience: 'admin',
  },
]

export function getVideoGuidesForAudience(isAdmin: boolean): VideoGuide[] {
  return VIDEO_GUIDES.filter((v) => v.audience === 'all' || (v.audience === 'admin') === isAdmin)
}
