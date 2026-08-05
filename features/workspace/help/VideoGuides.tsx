'use client'

import { useMemo } from 'react'
import { PlayCircle, Clock } from 'lucide-react'
import { getVideoGuidesForAudience } from '@/lib/data/video-guides'

export default function VideoGuides({ isAdmin }: { isAdmin: boolean }) {
  const videos = useMemo(() => getVideoGuidesForAudience(isAdmin), [isAdmin])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {videos.map((video) => (
        <a
          key={video.id}
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-3 rounded-2xl border border-border-card bg-surface p-4 hover:bg-surface-hover transition-colors duration-150"
        >
          <div
            className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 40, height: 40, backgroundColor: 'var(--color-success-muted)' }}
          >
            <PlayCircle size={20} className="text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-heading truncate">{video.title}</p>
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{video.description}</p>
            <div className="flex items-center gap-1 mt-1.5 text-sm text-subtle">
              <Clock size={12} />
              {video.duration}
            </div>
          </div>
        </a>
      ))}
    </div>
  )
}
