import { test, expect } from '@playwright/test'
import { mockApi } from './helpers'

const WS_ID = 'ws-test-123'

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page)
  })

  test('login page renders email and password fields', async ({ page }) => {
    await page.goto('/auth/login')

    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in|log in/i })).toBeVisible()
  })

  test('successful login navigates to the workspace dashboard', async ({ page }) => {
    await page.goto('/auth/login')

    await page.getByLabel(/email/i).fill('pastor@church.org')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /sign in|log in/i }).click()

    // After login, should redirect to workspace dashboard
    await expect(page).toHaveURL(new RegExp(`/${WS_ID}/dashboard`), { timeout: 10_000 })
  })

  test('unauthenticated users are redirected to /auth from protected routes', async ({ page }) => {
    // Visit a protected route without cookies
    await page.goto(`/${WS_ID}/contacts`)
    await expect(page).toHaveURL(/\/auth/, { timeout: 5_000 })
  })

  test('authenticated users are redirected away from /auth/login', async ({ page }) => {
    // Set auth cookie first
    await page.context().addCookies([
      { name: 'auth_token', value: 'test-token-abc', domain: 'localhost', path: '/' },
      { name: 'workspace_id', value: WS_ID, domain: 'localhost', path: '/' },
      { name: 'onboarding_done', value: '1', domain: 'localhost', path: '/' },
    ])

    await page.goto('/auth/login')
    // Should be redirected to dashboard, not stay on login
    await expect(page).toHaveURL(new RegExp(`/${WS_ID}/dashboard`), { timeout: 8_000 })
  })
})
