'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Pagination from '@/components/ui/pagination'
import { useSupportTickets } from '@/lib/hooks/useSupport'
import SupportTicketList from './SupportTicketList'
import NewSupportTicketModal from './NewSupportTicketModal'
import SupportTicketDetailModal from './SupportTicketDetailModal'
import type { SupportTicket } from '@/lib/types/support.types'

const PAGE_SIZE = 20

export default function SupportPage() {
  const [currentPage, setCurrentPage] = useState(1)
  const [newTicketOpen, setNewTicketOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)

  const { data, isLoading, isFetching, isError, error } = useSupportTickets({
    limit: PAGE_SIZE,
    offset: (currentPage - 1) * PAGE_SIZE,
  })

  const tickets = data?.data ?? []
  const totalItems = data?.totalRecords ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = startIndex + tickets.length
  const isRefetching = isFetching && !isLoading

  return (
    <div className="p-4 md:p-6 flex flex-col gap-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-start justify-between gap-4 flex-wrap"
      >
        <div>
          <h1 className="font-bold text-2xl text-heading">Support</h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-muted)', marginTop: 2 }}>
            Track your support tickets and reach out to our team.
          </p>
        </div>

        <Button onClick={() => setNewTicketOpen(true)}>
          <Plus size={15} strokeWidth={2.5} />
          New ticket
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className={`flex flex-col gap-5 transition-opacity duration-150 ${isRefetching ? 'opacity-60' : 'opacity-100'}`}
      >
        <SupportTicketList
          tickets={tickets}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onSelect={setSelectedTicket}
        />

        {!isLoading && !isError && tickets.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
            onPageChange={setCurrentPage}
            itemLabel="tickets"
          />
        )}
      </motion.div>

      <NewSupportTicketModal open={newTicketOpen} onOpenChange={setNewTicketOpen} />
      <SupportTicketDetailModal ticket={selectedTicket} onOpenChange={(open) => !open && setSelectedTicket(null)} />
    </div>
  )
}
