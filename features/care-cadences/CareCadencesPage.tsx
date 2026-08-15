'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import CareCadencesOverview from './CareCadencesOverview'
import ShepherdBoard from './ShepherdBoard'
import CadenceRules from './CadenceRules'

export default function CareCadencesPage() {
  const [tab, setTab] = useState('overview')
  const [createOpen, setCreateOpen] = useState(false)
  const { member, isLoading: memberLoading } = useCurrentMember()
  const canManage =
    !memberLoading &&
    (!!member?.isOwner || !!member?.permissions.includes('CARE_CADENCE_MANAGE'))

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-heading sm:text-[22px]">Care Cadences</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Remind management when contacts need follow-up — default First hello checkpoints at day
            1, 3, and 7.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setTab('rules')
              setCreateOpen(true)
            }}
            className="mt-3 sm:mt-0 self-start rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors"
          >
            New cadence
          </button>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="board">Shepherd Board</TabsTrigger>
          <TabsTrigger value="rules">Cadence rules</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          <CareCadencesOverview />
        </TabsContent>

        <TabsContent value="board" className="mt-5">
          <ShepherdBoard />
        </TabsContent>

        <TabsContent value="rules" className="mt-5">
          <CadenceRules createOpen={createOpen} onCreateOpenChange={setCreateOpen} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
