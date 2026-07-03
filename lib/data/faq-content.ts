export type FaqAudience = 'all' | 'missionary' | 'admin'

export interface FaqEntry {
  id: string
  question: string
  answer: string
  category: string
  audience: FaqAudience
}

export const FAQ_CATEGORIES = [
  'Getting started',
  'Contacts',
  'QR code',
  'Pipeline',
  'Team',
  'Analytics',
  'Billing',
] as const

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'add-contact',
    question: 'How do I add a new contact?',
    answer:
      'Go to Contacts and tap "New contact". Fill in at least a first name — everything else (phone, email, address) is optional and can be added later.',
    category: 'Contacts',
    audience: 'all',
  },
  {
    id: 'import-contacts',
    question: 'Can I add contacts from a paper list or spreadsheet?',
    answer:
      'Yes. Use the Import option on the Contacts page to upload a CSV of names and phone numbers, or add them one at a time from the field using New contact.',
    category: 'Contacts',
    audience: 'all',
  },
  {
    id: 'qr-code-what',
    question: "What is the QR code for and how do people use it?",
    answer:
      'Your workspace QR code opens a short form for someone to enter their own details. Print it, share it, or display it at an event — everyone who scans it and submits is added straight to your Contacts list with source "QR".',
    category: 'QR code',
    audience: 'all',
  },
  {
    id: 'qr-analytics',
    question: 'How do I see how many people scanned my QR code?',
    answer:
      'Open QR Analytics from the sidebar to see scans, submissions, and conversion rate over time.',
    category: 'QR code',
    audience: 'all',
  },
  {
    id: 'pipeline-stages',
    question: 'What do the pipeline stages mean?',
    answer:
      'Contacts move through New Contact → Contacted → Interested → Discipleship → Joined Church as your relationship with them progresses. Drag a contact card between columns on the Pipeline page to update their stage.',
    category: 'Pipeline',
    audience: 'all',
  },
  {
    id: 'invite-team',
    question: 'How do I invite a team member?',
    audience: 'admin',
    category: 'Team',
    answer:
      'Go to Team and select "Invite member". Enter their email and choose their permissions — they will receive an invite link by email.',
  },
  {
    id: 'permissions',
    question: 'What can I control with member permissions?',
    audience: 'admin',
    category: 'Team',
    answer:
      'From the Team page you can grant or revoke access per member — for example who can edit contacts, delete contacts, or manage billing. Workspace owners always have full access.',
  },
  {
    id: 'workspace-analytics',
    question: 'Where can I see overall team performance?',
    audience: 'admin',
    category: 'Analytics',
    answer:
      'Team Analytics and Pipeline Analytics give you workspace-wide numbers — contacts added, stage conversion, and activity per missionary.',
  },
  {
    id: 'billing-plan',
    question: 'How do I check or change my plan?',
    audience: 'admin',
    category: 'Billing',
    answer: 'Open Billing from the sidebar to see your current plan, usage, and upgrade options.',
  },
  {
    id: 'offline-use',
    question: 'Does HarvestTrack work without internet?',
    answer:
      "You can still open and read the Help section's articles offline once you've visited them with a connection. Adding or syncing contacts requires internet access.",
    category: 'Getting started',
    audience: 'all',
  },
]

export function getFaqsForAudience(isAdmin: boolean): FaqEntry[] {
  return FAQ_ENTRIES.filter((entry) => entry.audience === 'all' || (entry.audience === 'admin') === isAdmin)
}
