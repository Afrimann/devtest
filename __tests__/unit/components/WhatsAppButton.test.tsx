import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { WhatsAppButton } from '@/components/ui/whatsapp-button'
import { seedOwnerSession, resetStores } from '../../utils'

describe('WhatsAppButton', () => {
  beforeEach(() => seedOwnerSession())
  afterEach(() => resetStores())

  it('renders nothing when phone is empty string', () => {
    const { container } = render(<WhatsAppButton phone="" contactName="Alice" />)
    expect(container.firstChild).toBeNull()
  })

  describe('icon variant (default)', () => {
    it('renders an anchor tag', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" />)
      expect(screen.getByRole('link')).toBeInTheDocument()
    })

    it('opens in a new tab', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" />)
      expect(screen.getByRole('link')).toHaveAttribute('target', '_blank')
    })

    it('href points to wa.me with sanitized Nigerian number', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" />)
      const href = screen.getByRole('link').getAttribute('href') ?? ''
      expect(href).toContain('wa.me/2348012345678')
    })

    it('href includes the contact name in the message', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice Smith" />)
      const href = screen.getByRole('link').getAttribute('href') ?? ''
      expect(decodeURIComponent(href)).toContain('Alice Smith')
    })

    it('href includes the workspace church name', () => {
      // seedOwnerSession sets workspace name to "Test Church"
      render(<WhatsAppButton phone="08012345678" contactName="Alice" />)
      const href = screen.getByRole('link').getAttribute('href') ?? ''
      expect(decodeURIComponent(href)).toContain('Test Church')
    })

    it('does not display visible text label', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" />)
      expect(screen.queryByText('WhatsApp')).not.toBeInTheDocument()
    })
  })

  describe('full variant', () => {
    it('shows "WhatsApp" text label', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" variant="full" />)
      expect(screen.getByText('WhatsApp')).toBeInTheDocument()
    })

    it('renders an anchor tag', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" variant="full" />)
      expect(screen.getByRole('link')).toBeInTheDocument()
    })

    it('href points to wa.me', () => {
      render(<WhatsAppButton phone="08012345678" contactName="Alice" variant="full" />)
      const href = screen.getByRole('link').getAttribute('href') ?? ''
      expect(href).toContain('wa.me/')
    })
  })
})
