'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  User,
  Bell,
  Shield,
  HelpCircle,
  ChevronRight,
  LogOut,
  Loader2,
  Wheat,
} from 'lucide-react'
import { useUserStore } from '@/lib/stores/user.store'
import { useLogout } from '@/lib/hooks/useAuth'

const settings = [
  { icon: User, label: 'Profile', href: '#' },
  { icon: Bell, label: 'Notifications', href: '#' },
  { icon: Shield, label: 'Privacy & Security', href: '#' },
  { icon: HelpCircle, label: 'Help & Support', href: '#' },
]

export default function MorePage() {
  const user = useUserStore((state) => state.user)
  const { mutate: logout, isPending } = useLogout()
  const router = useRouter()

  const initials = user?.email
    ? user.email.split('@')[0].split('.').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'US'

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-y-auto" style={{ backgroundColor: '#f9fafb' }}>
      <div className="p-4 sm:p-6 flex flex-col gap-4">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl p-5 flex items-center gap-4"
          style={{ border: '1px solid #f0f0f0' }}
        >
          <div
            className="flex items-center justify-center rounded-full font-bold text-white shrink-0"
            style={{ width: 52, height: 52, backgroundColor: '#1A7A3C', fontSize: 18 }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate" style={{ fontSize: 16, color: '#111827' }}>
              {user?.username || user?.fullName || 'User'}
            </p>
            <p className="truncate" style={{ fontSize: 14, color: '#6b7280' }}>
              {user?.email}
            </p>
          </div>
        </motion.div>

        {/* Settings */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white rounded-2xl overflow-hidden"
          style={{ border: '1px solid #f0f0f0' }}
        >
          {settings.map((item, i) => (
            <button
              key={item.label}
              onClick={() => router.push(item.href)}
              className="w-full flex items-center gap-3 px-5 py-4 transition-colors duration-150"
              style={{ borderBottom: i < settings.length - 1 ? '1px solid #f9fafb' : 'none' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f9fafb')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <item.icon size={20} style={{ color: '#6b7280' }} />
              <span className="flex-1 text-left font-medium" style={{ fontSize: 15, color: '#111827' }}>
                {item.label}
              </span>
              <ChevronRight size={18} style={{ color: '#9ca3af' }} />
            </button>
          ))}
        </motion.div>

        {/* Logout */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          onClick={() => logout()}
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 rounded-2xl py-4 font-semibold text-white transition-all duration-150"
          style={{
            backgroundColor: '#dc2626',
            opacity: isPending ? 0.8 : 1,
          }}
          onMouseEnter={(e) => { if (!isPending) e.currentTarget.style.backgroundColor = '#b91c1c' }}
          onMouseLeave={(e) => { if (!isPending) e.currentTarget.style.backgroundColor = '#dc2626' }}
        >
          {isPending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogOut size={18} />
          )}
          <span>{isPending ? 'Signing out…' : 'Sign out'}</span>
        </motion.button>
      </div>
    </div>
  )
}
