import { expect, test, type Page } from '@playwright/test';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, createConfirmedUser, deleteTestUsers, memberDisplayName, recoveryHref, signupHref, stack } from './stack';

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

// Every test fails on a page error, a console error or a console warning (the app's own warnings are error kinds
// from safeLog) that the test did not expect. Each message is kept with the address that caused it, so an
// expected one is allowed by its address and not by its wording alone.
let problems: string[] = [];
test.beforeEach(({ page }) => {
  problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.name} @ -`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()} @ ${m.location().url}`);
  });
});
test.afterEach(() => { expect(problems).toEqual([]); });
const allow = (re: RegExp) => { problems = problems.filter((p) => !re.test(p)); };
/** A refused sign-in or password check: the browser itself logs the 400 from the sign-in endpoint. */
/** The app's own warning (an error kind only) when a reset link's token is refused. */
const BAD_LINK_WARNING = /^warning: reset link: invalid_jwt/;
const REFUSED_SIGN_IN = /^error: .*status of 400.* @ .*\/auth\/v1\/token/;

async function signUp(page: Page, email: string, name = 'Ana') {
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill(name);
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  // The first sync run, answered up to its last request: the household check after the pull (the member list is the
  // pull's last). A test that goes offline before then would cut the check off and the app would log its failure.
  const sync = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()) && r.ok());
  await page.getByRole('button', { name: copy.auth.createAccount, exact: true }).click();
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  await sync;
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
  expect(await memberDisplayName(email)).toBe('Ana'); // the household really exists, with the person's name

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
  allow(REFUSED_SIGN_IN);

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
  allow(REFUSED_SIGN_IN);
});

async function expectShellFits(page: Page, email: string) {
  await signUp(page, email);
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
}

test('the shell fits the screen: tab bar at the bottom, no sideways scrolling, content in a centred column', async ({ page }) => {
  await expectShellFits(page, uniqueEmail('shell'));
});

test.describe('at 430 px wide', () => {
  test.use({ viewport: { width: 430, height: 900 } });
  test('the shell fits', async ({ page }, info) => {
    test.skip(info.project.name !== 'pixel', 'one project is enough for this width');
    await expectShellFits(page, uniqueEmail('shell430'));
  });
});

test('Calendar shows the next 14 days', async ({ page }) => {
  await signUp(page, uniqueEmail('cal'));
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.calendar }).click();
  await expect(page.getByRole('heading', { name: copy.calendar.title })).toBeVisible();
  await expect(page.getByText(copy.calendar.empty)).toBeVisible();
});

// Writes one held change straight into the phone copy, then tells the app the outbox changed.
async function seedHeld(page: Page, held = true, count = 1) {
  await page.evaluate(([held, count]) => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('plant-app');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('outbox', 'readwrite');
      for (let i = 0; i < (count as number); i++) {
        tx.objectStore('outbox').add({ op: { kind: 'delete', table: 'plants', id: `p-held-${i}` }, attempts: held ? 5 : 0, held, rowId: `p-held-${i}` });
      }
      tx.oncomplete = () => { db.close(); window.dispatchEvent(new Event('plant:outbox-changed')); resolve(); };
      tx.onerror = () => reject(tx.error);
    };
  }), [held, count] as const);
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
  await page.getByRole('button', { name: copy.profile.signOut, exact: true }).click(); // a held change counts as unsent
  await page.getByRole('dialog').getByRole('button', { name: copy.profile.signOutAnyway }).click();
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible();
  expect(await outboxCount(page)).toBe(0);
});

test('forgot password: asks for the reset email with the app origin as the return address', async ({ page, baseURL }) => {
  const email = uniqueEmail('forgot');
  await createConfirmedUser(email, PASSWORD);
  await page.goto('/');
  const request = page.waitForRequest((r) => r.url().includes('/auth/v1/recover'));
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByRole('button', { name: copy.auth.forgot }).click();
  expect(new URL((await request).url()).searchParams.get('redirect_to')).toBe(baseURL);
  await expect(page.getByText(copy.auth.forgotSent)).toBeVisible();
});

test('a reset link opens Set a new password; the new password works', async ({ page, baseURL }) => {
  const email = uniqueEmail('reset');
  await createConfirmedUser(email, PASSWORD);
  await page.goto(await recoveryHref(email, baseURL!));
  await expect(page.getByRole('heading', { name: copy.auth.resetTitle })).toBeVisible();
  // not signed in to the app proper: no tab bar
  await expect(page.getByRole('navigation', { name: copy.nav.label })).toHaveCount(0);

  const save = page.getByRole('button', { name: copy.auth.setPassword });
  await page.getByLabel(copy.auth.newPassword, { exact: true }).fill('Garden2026');
  await expect(page.getByTestId('pw-rules').getByText(copy.auth.rule.special)).toHaveAttribute('data-ok', 'false');
  await expect(save).toBeDisabled();
  await page.getByLabel(copy.auth.newPassword, { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel(copy.auth.confirmPassword).fill('Different-2027');
  await save.click();
  await expect(page.getByText(copy.auth.mismatch)).toBeVisible();
  await page.getByLabel(copy.auth.confirmPassword).fill(NEW_PASSWORD);
  await save.click();
  await expect(page.getByText(copy.home.empty)).toBeVisible();

  await openProfile(page);
  await signOut(page);
  await signIn(page, email, PASSWORD);
  await expect(page.getByText(copy.auth.wrongPassword)).toBeVisible();
  await signIn(page, email, NEW_PASSWORD);
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  allow(REFUSED_SIGN_IN);
});

test('a reset link that is expired, used or not real shows the problem and Send a new link', async ({ page }) => {
  for (const hash of [
    '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
    '#access_token=not-a-real-token&refresh_token=nope&type=recovery',
  ]) {
    await page.goto('/'); // the app is already open; the link then changes only the part after #, which reloads it
    await page.goto(`/${hash}`);
    await expect(page.getByText(copy.auth.linkExpired)).toBeVisible();
    await expect(page.getByRole('heading', { name: copy.auth.resetTitle })).toHaveCount(0);
    await expect(page.getByRole('button', { name: copy.auth.sendNewLink })).toBeVisible();
  }
  allow(BAD_LINK_WARNING);
});

test('sign out asks first when changes have not reached the cloud; Stay keeps them, Sign out anyway wipes the phone', async ({ page, context }) => {
  await signUp(page, uniqueEmail('unsent'));
  await context.setOffline(true);
  await seedHeld(page, false, 2);
  await openProfile(page);
  await page.getByRole('button', { name: copy.profile.signOut, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(copy.profile.unsentTitle(2))).toBeVisible();
  await expect(dialog.getByText(copy.profile.unsentBody(2))).toBeVisible();

  await dialog.getByRole('button', { name: copy.profile.stay }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { name: copy.profile.title })).toBeVisible(); // still signed in
  expect(await outboxCount(page)).toBe(2); // and nothing was lost
  // From the count until Stay no change could be saved (KI-21); after Stay they can be again.
  await page.getByRole('link', { name: copy.profile.rooms }).click();
  const add = page.getByRole('form', { name: copy.categories.addHeading });
  await add.getByLabel(copy.categories.newNameLabel).fill('Porch');
  await add.getByRole('button', { name: copy.categories.addButton }).click();
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.added('Porch'));
  expect(await outboxCount(page)).toBe(3);
  await openProfile(page);

  await page.getByRole('button', { name: copy.profile.signOut, exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: copy.profile.signOutAnyway }).click();
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible();
  expect(await outboxCount(page)).toBe(0);
  await context.setOffline(false);
  // While offline the browser itself logs each refused request; only those messages are expected here.
  const escaped = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  allow(new RegExp(`^error: .*ERR_INTERNET_DISCONNECTED @ (${escaped(stack().url)}|.*/favicon\\.svg)`));
});

test('a failed reset link does not trap the next normal sign-in on Set a new password', async ({ page }) => {
  const email = uniqueEmail('badlink');
  await createConfirmedUser(email, PASSWORD);
  await page.goto('/');
  await page.goto('/#access_token=not-a-real-token&refresh_token=nope&type=recovery');
  await expect(page.getByText(copy.auth.linkExpired)).toBeVisible();
  expect(page.url()).not.toContain('access_token'); // taken out of the address
  await signIn(page, email, PASSWORD);
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  await expect(page.getByRole('heading', { name: copy.auth.resetTitle })).toHaveCount(0);
  await page.reload(); // and a reload doesn't repeat the failed link
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  allow(BAD_LINK_WARNING);
  allow(REFUSED_SIGN_IN);
});

test('a good reset link stays in force across a reload and Back, and has a way out', async ({ page, baseURL }) => {
  const email = uniqueEmail('resetkeep');
  await createConfirmedUser(email, PASSWORD);
  await page.goto('/');
  await page.goto(await recoveryHref(email, baseURL!));
  const heading = page.getByRole('heading', { name: copy.auth.resetTitle });
  await expect(heading).toBeVisible();
  expect(page.url()).not.toContain('access_token'); // the tokens are not left in the address or the history
  await page.reload();
  await expect(heading).toBeVisible(); // a reload doesn't skip the reset
  await page.goBack();
  expect(page.url()).not.toContain('access_token');
  await expect(heading).toBeVisible();

  await page.getByRole('button', { name: copy.auth.cancelReset }).click();
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible(); // still signed out
});

test('signing up with an email that already has an account gives the same neutral answer', async ({ page }) => {
  const email = uniqueEmail('exists');
  await createConfirmedUser(email, PASSWORD);
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill('Ana');
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: copy.auth.createAccount, exact: true }).click();
  await expect(page.getByText(copy.auth.checkEmail)).toBeVisible();
  await expect(page.getByText(/already has an account/i)).toHaveCount(0);
  allow(/^error: .*status of 422.* @ .*\/auth\/v1\/signup/);
});

/** Ends the sign-in without the button, the way an expired or revoked session does. */
async function dropSession(page: Page) {
  // Removed and reloaded in one step, so the running app has no time to try a send with no session.
  await page.evaluate(() => {
    for (const store of [localStorage, sessionStorage]) {
      for (const k of Object.keys(store)) if (k.startsWith('sb-')) store.removeItem(k);
    }
    window.location.reload();
  });
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible();
}

test("someone else signing in on the phone never sees the last person's garden or unsent changes", async ({ page }) => {
  const a = uniqueEmail('owner-a');
  const b = uniqueEmail('owner-b');
  await createConfirmedUser(b, PASSWORD);
  await signUp(page, a);
  await seedHeld(page);
  await dropSession(page); // A's session ends without the button: the copy stays for A
  expect(await outboxCount(page)).toBe(1);

  await signIn(page, b, PASSWORD);
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  expect(await outboxCount(page)).toBe(0); // A's queued change was never sent under B
  await expect(page.getByRole('link', { name: new RegExp(copy.held.notice(1)) })).toHaveCount(0);
});

test('the same person signing back in after a session ended keeps their unsent changes', async ({ page }) => {
  const a = uniqueEmail('owner-same');
  await signUp(page, a);
  await seedHeld(page);
  await dropSession(page);
  await signIn(page, a, PASSWORD);
  await expect(page.getByRole('link', { name: new RegExp(copy.held.notice(1)) })).toBeVisible();
  expect(await outboxCount(page)).toBe(1);
});

test("if the garden can't be found, say so and offer Try again; it also retries when back online", async ({ page }) => {
  let calls = 0;
  await page.route('**/rest/v1/rpc/ensure_household', (route) => {
    calls++;
    return calls <= 2 ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"x"}' }) : route.continue();
  });
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill('Ana');
  await page.getByLabel(copy.auth.email).fill(uniqueEmail('nohh'));
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: copy.auth.createAccount, exact: true }).click();
  await expect(page.getByText(copy.app.loadFailed)).toBeVisible();
  await expect(page.getByText(copy.home.empty)).toHaveCount(0); // not an empty garden
  await page.getByRole('button', { name: copy.app.tryAgain }).click(); // still failing (second call)
  // Wait for that second call: going online before it starts would merge both retries into one (a test race, seen
  // in Task 9 fix round 1: only two calls were made and the page stayed on the failure screen).
  await expect.poll(() => calls).toBe(2);
  await expect(page.getByText(copy.app.loadFailed)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('online'))); // back online: tried again by itself
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  allow(/^error: .*status of 500.* @ .*ensure_household/);
  allow(/^warning: auth: ensure household/);
});

test('a sign-up confirmation link signs the person in and leaves no token in the address or history', async ({ page, baseURL }) => {
  const email = uniqueEmail('confirm');
  const href = await signupHref(email, PASSWORD, baseURL!);
  expect(href).toContain('type=signup');
  await page.goto('/');
  await page.goto(href); // opened in a tab where the app is already open
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  await expect(page.getByRole('heading', { name: copy.auth.resetTitle })).toHaveCount(0); // not a password reset
  expect(page.url()).not.toContain('access_token');
  expect(page.url()).not.toContain('refresh_token');
  await page.goBack();
  expect(page.url()).not.toContain('access_token');
  await page.goForward();
  expect(page.url()).not.toContain('access_token');
  await page.reload();
  await expect(page.getByText(copy.home.empty)).toBeVisible(); // the session was kept
});
