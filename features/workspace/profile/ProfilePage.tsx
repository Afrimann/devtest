'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useProfile } from '@/lib/hooks/useSettings'
import ProfileTab from './ProfileTab'
import SecurityTab from './SecurityTab'
import NotificationsTab from './NotificationsTab'
import PreferencesTab from './PreferencesTab'

const VALID_TABS = ['profile', 'security', 'notifications', 'preferences'] as const

export default function ProfilePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  useProfile()

  const tabParam = searchParams.get('tab')
  const activeTab = (VALID_TABS as readonly string[]).includes(tabParam ?? '') ? tabParam! : 'profile'

  function handleTabChange(value: string) {
    router.replace(`?tab=${value}`, { scroll: false })
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
      <div className="p-4 sm:p-6 max-w-3xl mx-auto flex flex-col gap-5">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-heading transition-colors duration-150 w-fit"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div>
          <h1 className="font-bold text-lg text-heading">Profile &amp; settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your personal details, security, notifications, and preferences.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>

          <div className="bg-white rounded-2xl p-5 sm:p-6 mt-4" style={{ border: '1px solid var(--color-border-card)' }}>
            <TabsContent value="profile"><ProfileTab /></TabsContent>
            <TabsContent value="security"><SecurityTab /></TabsContent>
            <TabsContent value="notifications"><NotificationsTab /></TabsContent>
            <TabsContent value="preferences"><PreferencesTab /></TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
