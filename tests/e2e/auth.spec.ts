import { expect, test, type Page } from '@playwright/test';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, createConfirmedUser, deleteTestUsers } from './stack';

const PASSWORD = 'Sproutsy-2026';
const NEW_PASSWORD = 'Greenhouse-2027';
const created: string[] = [];
let counter = 0;

function uniqueEmail(tag: string): string {
  const email = `auth-${tag}-${Date.now()}-${counter++}-${Math.random().toString(36).slice(2, 6)}@${TEST_EMAIL_DOMAIN}`;
  created.push(email);
  return email;
}

test.afterAll(async () => { await deleteTestUsers(created); });

// Every test fails on a page error or a console error the app did not expect.
let problems: string[] = [];
test.beforeEach(({ page }) => {
  problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.name}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
});
test.afterEach(() => { expect(problems).toEqual([]); });

async function signUp(page: Page, email: string, name = 'Ana') {
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill(name);
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: copy.auth.createAccount, exact: true }).click();
  await expect(page.getByText(copy.home.empty)).toBeVisible();
}

async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(password);
  await page.getByRole('button', { name: copy.auth.signIn, exact: true }).click();
}

async function openProfile(page: Page) {
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.profile }).click();
  await expect(page.getByRole('heading', { name: copy.profile.title })).toBeVisible();
}

async function signOut(page: Page) {
  await page.getByRole('button', { name: copy.profile.signOut, exact: true }).click();
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible();
}

test('a weak password shows the unmet rules and cannot be submitted', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill('Ana');
  await page.getByLabel(copy.auth.email).fill(uniqueEmail('weak'));
  await page.getByLabel(copy.auth.password, { exact: true }).fill('Garden2026');
  const rules = page.getByTestId('pw-rules');
  await expect(rules.getByText(copy.auth.rule.special)).toHaveAttribute('data-ok', 'false');
  await expect(rules.getByText(copy.auth.rule.length)).toHaveAttribute('data-ok', 'true');
  await expect(page.getByRole('button', { name: copy.auth.createAccount, exact: true })).toBeDisabled();
});

test('sign up lands on the empty Home; change password, sign out, sign in with the new one', async ({ page }) => {
  const email = uniqueEmail('flow');
  await signUp(page, email);

  await openProfile(page);
  await page.getByLabel(copy.profile.currentPassword).fill(PASSWORD);
  await page.getByLabel(copy.profile.newPassword, { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel(copy.profile.confirmPassword).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: copy.profile.updatePassword, exact: true }).click();
  await expect(page.getByText(copy.profile.passwordUpdated)).toBeVisible();

  await signOut(page);
  // The old password no longer works; the new one does.
  await signIn(page, email, PASSWORD);
  await expect(page.getByText(copy.auth.wrongPassword)).toBeVisible();
  await signIn(page, email, NEW_PASSWORD);
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  // The refused attempt with the old password is logged by the browser itself; that one message is expected.
  problems = problems.filter((p) => !/status of 400/.test(p));

  // Sign out and in again: Home again.
  await openProfile(page);
  await signOut(page);
  await signIn(page, email, NEW_PASSWORD);
  await expect(page.getByText(copy.home.empty)).toBeVisible();
});

test('a wrong password shows the wrong-password message', async ({ page }) => {
  const email = uniqueEmail('wrong');
  await createConfirmedUser(email, PASSWORD);
  await page.goto('/');
  await signIn(page, email, 'Not-the-password-1');
  await expect(page.getByText(copy.auth.wrongPassword)).toBeVisible();
  // The browser logs the refused request itself; that one message is expected here.
  problems = problems.filter((p) => !/status of 400/.test(p));
});

test('the shell fits the screen: tab bar at the bottom, no sideways scrolling, content in a centred column', async ({ page }) => {
  await signUp(page, uniqueEmail('shell'));
  const nav = page.getByRole('navigation', { name: copy.nav.label });
  await expect(nav.getByRole('link')).toHaveCount(5);
  await expect(nav.getByRole('link', { name: copy.nav.add })).toBeVisible();
  const vp = page.viewportSize()!;
  const box = (await nav.boundingBox())!;
  expect(Math.round(box.x)).toBe(0);
  expect(Math.round(box.width)).toBe(vp.width); // full width
  expect(Math.round(box.y + box.height)).toBe(vp.height); // at the bottom
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const column = (await page.getByTestId('column').boundingBox())!;
  expect(column.width).toBeLessThanOrEqual(720);
  expect(Math.abs(column.x + column.width / 2 - vp.width / 2)).toBeLessThan(2); // centred
});

test('Calendar shows the next 14 days', async ({ page }) => {
  await signUp(page, uniqueEmail('cal'));
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.calendar }).click();
  await expect(page.getByRole('heading', { name: copy.calendar.title })).toBeVisible();
  await expect(page.getByText(copy.calendar.empty)).toBeVisible();
});

// Writes one held change straight into the phone copy, then tells the app the outbox changed.
async function seedHeld(page: Page) {
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('plant-app');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('outbox', 'readwrite');
      tx.objectStore('outbox').add({ op: { kind: 'delete', table: 'plants', id: 'p-held' }, attempts: 5, held: true, rowId: 'p-held' });
      tx.oncomplete = () => { db.close(); window.dispatchEvent(new Event('plant:outbox-changed')); resolve(); };
      tx.onerror = () => reject(tx.error);
    };
  }));
}

const outboxCount = (page: Page) => page.evaluate(() => new Promise<number>((resolve, reject) => {
  const open = indexedDB.open('plant-app');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result;
    const r = db.transaction('outbox').objectStore('outbox').count();
    r.onsuccess = () => { db.close(); resolve(r.result); };
  };
}));

test('held changes show a notice on every screen, can be discarded after a confirmation, and sign-out clears the phone copy', async ({ page }) => {
  await signUp(page, uniqueEmail('held'));
  await seedHeld(page);
  const notice = page.getByRole('link', { name: new RegExp(copy.held.notice(1)) });
  await expect(notice).toBeVisible();
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.calendar }).click();
  await expect(notice).toBeVisible(); // still there on another screen

  await notice.click();
  await expect(page.getByRole('heading', { name: copy.held.title })).toBeVisible();
  await expect(page.getByRole('button', { name: copy.held.tryAgain })).toBeVisible();
  await page.getByRole('button', { name: copy.held.discard, exact: true }).click();
  await page.getByRole('button', { name: copy.held.keep }).click(); // cancelling keeps it
  expect(await outboxCount(page)).toBe(1);
  await page.getByRole('button', { name: copy.held.discard, exact: true }).click();
  await page.getByRole('button', { name: copy.held.discardConfirm }).click();
  await expect(page.getByText(copy.held.empty)).toBeVisible();
  expect(await outboxCount(page)).toBe(0);

  await seedHeld(page);
  await openProfile(page);
  await signOut(page);
  expect(await outboxCount(page)).toBe(0);
});
