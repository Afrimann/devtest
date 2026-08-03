'use client'

import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { Joyride, STATUS, type EventData, type Step } from 'react-joyride'

const TOUR_DONE_KEY = 'harvesttrack-help-tour-done'

const steps: Step[] = [
  {
    target: 'body',
    placement: 'center',
    title: 'Welcome to HarvestTrack',
    content: "Here's a quick look at the core places you'll use every day.",
  },
  {
    target: 'a[href$="/dashboard"]',
    content: 'Your dashboard — a snapshot of recent activity across the workspace.',
  },
  {
    target: 'a[href$="/contacts"]',
    content: 'Add and manage the people you meet in the field.',
  },
  {
    target: 'a[href$="/qr"]',
    content: 'Share your QR code so people can add themselves as a contact.',
  },
  {
    target: 'a[href$="/team"]',
    content: 'Invite teammates and see who has access to this workspace.',
  },
  {
    target: 'a[href$="/more"]',
    content: 'Settings, your profile, and this Help & Support section live here.',
  },
]

export interface GettingStartedTourHandle {
  replay: () => void
}

const GettingStartedTour = forwardRef<GettingStartedTourHandle>((_props, ref) => {
  const [run, setRun] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!window.localStorage.getItem(TOUR_DONE_KEY)) setRun(true)
  }, [])

  useImperativeHandle(ref, () => ({
    replay: () => setRun(true),
  }))

  function handleEvent(data: EventData) {
    const { status } = data
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      window.localStorage.setItem(TOUR_DONE_KEY, '1')
      setRun(false)
    }
  }

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      onEvent={handleEvent}
      options={{
        primaryColor: 'var(--color-primary)',
        zIndex: 10000,
        showProgress: true,
        buttons: ['back', 'skip', 'primary'],
      }}
    />
  )
})

GettingStartedTour.displayName = 'GettingStartedTour'

export default GettingStartedTour
