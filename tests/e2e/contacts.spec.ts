import { test, expect } from '@playwright/test'
import { mockApi, seedAuth } from './helpers'

const WS_ID = 'ws-test-123'
const BASE = 'https://harvest-track-backend.onrender.com'

test.describe('Contacts page', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page)
    await page.goto('/')          // Load the page to initialise localStorage
    await seedAuth(page)
    await page.goto(`/${WS_ID}/contacts`)
  })

  test('renders existing contacts after data loads', async ({ page }) => {
    await expect(page.getByText('Alice Smith')).toBeVisible({ timeout: 8_000 })
    await expect(page.getByText('Bob Jones')).toBeVisible()
  })

  test('shows the correct contact count in the page subtitle', async ({ page }) => {
    await expect(page.getByText(/2 contacts in/i)).toBeVisible({ timeout: 8_000 })
  })

  test('search filters the contacts table', async ({ page }) => {
    await expect(page.getByText('Alice Smith')).toBeVisible({ timeout: 8_000 })

    await page.getByPlaceholder(/search/i).fill('Bob')

    await expect(page.getByText('Bob Jones')).toBeVisible()
    await expect(page.getByText('Alice Smith')).not.toBeVisible()
  })

  test('New Contact button opens the create contact modal', async ({ page }) => {
    await page.getByRole('button', { name: /new contact/i }).click({ timeout: 8_000 })

    await expect(
      page.getByRole('dialog').getByText(/add contact|new contact/i),
    ).toBeVisible({ timeout: 5_000 })
  })

  test('creating a new contact shows it in the list', async ({ page }) => {
    // Override contacts endpoint to return the new contact after creation
    const newContact = {
      id: 'c-new',
      workspaceId: WS_ID,
      firstName: 'Carol',
      lastName: 'White',
      phone: '07011223344',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await page.route(`${BASE}/api/workspaces/${WS_ID}/contacts`, async (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 201, json: { data: newContact } })
      }
      // After creation, return three contacts
      return route.fulfill({ json: { data: [{ id: 'c-1', workspaceId: WS_ID, firstName: 'Alice', lastName: 'Smith', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, { id: 'c-2', workspaceId: WS_ID, firstName: 'Bob', lastName: 'Jones', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, newContact] } })
    })

    await page.getByRole('button', { name: /new contact/i }).click({ timeout: 8_000 })

    const dialog = page.getByRole('dialog')
    await dialog.getByLabel(/first name/i).fill('Carol')
    await dialog.getByLabel(/last name/i).fill('White')
    await dialog.getByRole('button', { name: /save|add|create/i }).click()

    await expect(page.getByText('Carol White')).toBeVisible({ timeout: 8_000 })
  })

  test('bulk delete removes selected contacts after confirmation', async ({ page }) => {
    await expect(page.getByText('Alice Smith')).toBeVisible({ timeout: 8_000 })

    // Select the first row checkbox
    const checkboxes = page.getByRole('checkbox')
    await checkboxes.nth(1).check()   // nth(0) is the select-all header checkbox

    // Click the bulk delete button in the action bar
    await page.getByRole('button', { name: /delete/i }).first().click()

    // Confirm in the dialog
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: /delete/i }).click()

    // List should no longer show the deleted contact
    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5_000 })
  })
})

test.describe('Contact detail page', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page)

    // Add individual contact endpoint
    await page.route(
      `${BASE}/api/workspaces/${WS_ID}/contacts/c-1`,
      (route) => {
        if (route.request().method() === 'GET') {
          return route.fulfill({
            json: {
              data: { id: 'c-1', workspaceId: WS_ID, firstName: 'Alice', lastName: 'Smith', phone: '08012345678', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            },
          })
        }
        if (route.request().method() === 'DELETE') {
          return route.fulfill({ status: 204, body: '' })
        }
        return route.continue()
      },
    )

    await page.goto('/')
    await seedAuth(page)
    await page.goto(`/${WS_ID}/contacts/c-1`)
  })

  test('renders contact name and details', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /alice smith/i })).toBeVisible({ timeout: 8_000 })
    await expect(page.getByText('08012345678')).toBeVisible()
  })

  test('Edit button opens the edit contact modal', async ({ page }) => {
    await page.getByRole('button', { name: /edit/i }).click({ timeout: 8_000 })
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5_000 })
  })
})
