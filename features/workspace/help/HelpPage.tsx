'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { LifeBuoy, MessageSquare, RotateCcw, Video } from 'lucide-react'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import FaqList from './FaqList'
import VideoGuides from './VideoGuides'
import ContactSupportModal from './ContactSupportModal'
import FeedbackModal from './FeedbackModal'
import WhatsAppSupportButton from './WhatsAppSupportButton'
import GettingStartedTour, { type GettingStartedTourHandle } from './GettingStartedTour'
import HelpPageSkeleton from './HelpPageSkeleton'
import { useHelpOfflineCache } from './useHelpOfflineCache'

export default function HelpPage() {
  const { member, isLoading } = useCurrentMember()
  const isAdmin = Boolean(member?.isOwner)
  const [supportOpen, setSupportOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const tourRef = useRef<GettingStartedTourHandle>(null)

  useHelpOfflineCache()

  if (isLoading) return <HelpPageSkeleton />

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <div className="p-4 sm:p-6 flex flex-col gap-5 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h1 className="font-bold text-lg text-heading">Help & Support</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Find answers, watch a quick guide, or reach out to our team.
          </p>
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.04 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <QuickAction icon={RotateCcw} label="Replay tour" onClick={() => tourRef.current?.replay()} />
          <QuickAction icon={MessageSquare} label="Contact support" onClick={() => setSupportOpen(true)} />
          <QuickAction icon={LifeBuoy} label="Send feedback" onClick={() => setFeedbackOpen(true)} />
          <div className="flex items-center">
            <WhatsAppSupportButton />
          </div>
        </motion.div>

        {/* Video guides */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.08 }}>
          <div className="flex items-center gap-2 mb-2">
            <Video size={16} className="text-primary" />
            <h2 className="font-semibold text-sm text-heading">Video guides</h2>
          </div>
          <VideoGuides isAdmin={isAdmin} />
        </motion.div>

        {/* FAQ */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.12 }}>
          <h2 className="font-semibold text-sm text-heading mb-2">Frequently asked questions</h2>
          <FaqList isAdmin={isAdmin} />
        </motion.div>
      </div>

      <GettingStartedTour ref={tourRef} />
      <ContactSupportModal open={supportOpen} onOpenChange={setSupportOpen} />
      <FeedbackModal open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </div>
  )
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof LifeBuoy
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border-card bg-surface px-3 py-4 text-center hover:bg-surface-hover transition-colors duration-150"
    >
      <Icon size={18} className="text-primary" />
      <span className="text-xs font-medium text-body">{label}</span>
    </button>
  )
}
