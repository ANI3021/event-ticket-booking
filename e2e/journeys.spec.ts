import { expect, test, type Page } from '@playwright/test';

const unique = Date.now().toString(36).toUpperCase();

/** Saves a README screenshot when SCREENSHOTS=1, once animations have settled. */
async function capture(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return;
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
}

const seatsOn = async (page: Page, event: string) => {
  const card = page.getByRole('article').filter({ hasText: event });
  return Number((await card.getByText(/\d+ seats? left/).textContent())?.match(/\d+/)?.[0]);
};

test('a visitor registers, finds an event, books it and cancels', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/login/);
  await capture(page, 'login');

  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill(`ada-${unique}@example.com`);
  await page.getByLabel('Password').fill('correct-horse');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('heading', { name: 'Neon Skyline Live' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Indie Garden Sessions: sold out' })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'Manage' })).toBeHidden();
  await capture(page, 'events');

  await page.getByLabel('Event name').fill('neon');
  await expect(page.getByRole('article')).toHaveCount(1);
  const before = await seatsOn(page, 'Neon Skyline Live');

  await page.getByRole('button', { name: 'Book Neon Skyline Live' }).click();
  await page.getByRole('button', { name: 'More tickets' }).click();
  await expect(page.getByTestId('total')).toContainText('2,998');
  await capture(page, 'booking');
  await page.getByRole('button', { name: 'Book 2 tickets' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect.poll(() => seatsOn(page, 'Neon Skyline Live')).toBe(before - 2);

  await page.getByRole('link', { name: 'My bookings' }).click();
  await expect(page.getByText('2,998')).toBeVisible();
  await capture(page, 'my-bookings');
  await page.getByRole('button', { name: 'Cancel booking for Neon Skyline Live' }).click();
  await page.getByRole('button', { name: 'Yes, cancel it' }).click();
  await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Events' }).click();
  await expect.poll(() => seatsOn(page, 'Neon Skyline Live')).toBe(before);
});

test('an admin adds, edits, extends and deletes an event', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('admin-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('link', { name: 'Manage' }).click();
  await expect(page.getByRole('row', { name: /Neon Skyline Live/ })).toBeVisible();
  await capture(page, 'manage');

  await page.getByRole('button', { name: 'Add event' }).click();
  await page.getByLabel('Name').fill('Opera Gala');
  await page.getByLabel('Event code').fill('NEON-24');
  await page.getByLabel('Category').click();
  await page.getByRole('option', { name: 'Theatre' }).click();
  await page.getByLabel('Venue').fill('Grand Hall');
  await page.getByLabel('Date and time').fill('2099-01-01T20:00');
  await page.getByLabel('Ticket price').fill('1250');
  await page.getByLabel('Seats', { exact: true }).fill('40');
  await page.getByRole('button', { name: 'Save event' }).click();
  await expect(page.getByRole('alert')).toContainText('Event code NEON-24 is already in use');
  await capture(page, 'event-form');

  await page.getByLabel('Event code').fill(`OP-${unique}`);
  await page.getByRole('button', { name: 'Save event' }).click();
  const row = page.getByRole('row', { name: new RegExp(`OP-${unique}`) });
  await expect(row).toContainText('40');

  await row.getByRole('button', { name: /Add seats/ }).click();
  await page.getByLabel('Seats to add').fill('10');
  await page.getByRole('button', { name: 'Add seats', exact: true }).click();
  await expect(row).toContainText('50');

  await row.getByRole('button', { name: /Edit/ }).click();
  await page.getByLabel('Venue').fill('Royal Hall');
  await page.getByRole('button', { name: 'Save event' }).click();
  await expect(row).toContainText('Royal Hall');

  await row.getByRole('button', { name: /Delete/ }).click();
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await expect(row).toBeHidden();
});

test('every page fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('admin-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('article').first()).toBeVisible();

  for (const path of ['/', '/bookings', '/admin']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
    if (path === '/admin') await expect(page.getByRole('button', { name: /^Delete/ }).first()).toBeInViewport({ ratio: 1 });
    await capture(page, `phone-${path.slice(1) || 'events'}`);
  }
});
