import { Logo } from '@/components/ui/logo'

export default function AdminAuthCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div
      className="min-h-dvh flex items-center justify-center px-4 py-10"
      style={{ backgroundColor: '#0f1a14' }}
    >
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-2 mb-6">
          <Logo size={40} />
          <p className="text-sm font-semibold uppercase tracking-widest text-white/50">
            HarvestTrack Admin
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl px-6 py-7 sm:px-8 sm:py-8">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-heading">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>

        <p className="mt-6 text-center text-sm text-white/40">
          Internal platform access only.
        </p>
      </div>
    </div>
  )
}
