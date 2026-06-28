import { describe, it, expect } from 'vitest'
import { buildWhatsAppLink } from '@/lib/whatsapp'

describe('buildWhatsAppLink', () => {
  describe('phone sanitization', () => {
    it('converts leading-0 Nigerian format to 234 country code', () => {
      const url = buildWhatsAppLink({ phone: '08012345678', contactName: 'Alice' })
      expect(url).toContain('wa.me/2348012345678')
    })

    it('leaves international-format numbers unchanged', () => {
      const url = buildWhatsAppLink({ phone: '+2348012345678', contactName: 'Alice' })
      expect(url).toContain('wa.me/2348012345678')
    })

    it('strips non-digit characters from phone', () => {
      const url = buildWhatsAppLink({ phone: '080 1234-5678', contactName: 'Alice' })
      expect(url).toContain('wa.me/2348012345678')
    })

    it('leaves a number that already has country code as-is', () => {
      const url = buildWhatsAppLink({ phone: '447911123456', contactName: 'Alice' })
      expect(url).toContain('wa.me/447911123456')
    })
  })

  describe('message template', () => {
    it('fills {name} placeholder with contactName', () => {
      const url = buildWhatsAppLink({
        phone: '08012345678',
        contactName: 'Michael',
        churchName: 'Grace Church',
        missionaryName: 'Pastor John',
      })
      const decoded = decodeURIComponent(url.split('?text=')[1])
      expect(decoded).toContain('Hi Michael')
    })

    it('fills {church_name} placeholder', () => {
      const url = buildWhatsAppLink({
        phone: '08012345678',
        contactName: 'Alice',
        churchName: 'Harvest Chapel',
        missionaryName: 'Peter',
      })
      const decoded = decodeURIComponent(url.split('?text=')[1])
      expect(decoded).toContain('Harvest Chapel')
    })

    it('fills {missionary_name} placeholder', () => {
      const url = buildWhatsAppLink({
        phone: '08012345678',
        contactName: 'Alice',
        churchName: 'Grace Church',
        missionaryName: 'Pastor Emmanuel',
      })
      const decoded = decodeURIComponent(url.split('?text=')[1])
      expect(decoded).toContain('Pastor Emmanuel')
    })

    it('uses default church name when not provided', () => {
      const url = buildWhatsAppLink({ phone: '08012345678', contactName: 'Alice' })
      const decoded = decodeURIComponent(url.split('?text=')[1])
      expect(decoded).toContain('our church')
    })

    it('supports a custom template override', () => {
      const url = buildWhatsAppLink({
        phone: '08012345678',
        contactName: 'Alice',
        templateText: 'Hello {name}, see you Sunday!',
      })
      const decoded = decodeURIComponent(url.split('?text=')[1])
      expect(decoded).toBe('Hello Alice, see you Sunday!')
    })
  })

  describe('URL format', () => {
    it('returns a wa.me URL', () => {
      const url = buildWhatsAppLink({ phone: '08012345678', contactName: 'Alice' })
      expect(url.startsWith('https://wa.me/')).toBe(true)
    })

    it('encodes the message text in the query string', () => {
      const url = buildWhatsAppLink({ phone: '08012345678', contactName: 'Alice' })
      expect(url).toContain('?text=')
      // The raw URL should not contain unencoded spaces
      const qs = url.split('?text=')[1]
      expect(qs).not.toContain(' ')
    })
  })
})
