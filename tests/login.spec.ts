// KAN-4: Functional Testing – Successful Login
import { test, expect } from '../fixtures/test';
import { getPassword } from '../fixtures/credentials';

const PASSWORD = getPassword();

test.describe('Successful login (KAN-4)', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard_user is redirected to the inventory page', async ({ page, loginPage, inventoryPage }) => {
    await test.step('Log in as standard_user with a valid password', async () => {
      await loginPage.login('standard_user', PASSWORD);
    });

    await test.step('Verify user is redirected to the Products page', async () => {
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items).not.toHaveCount(0);
    });
  });

  test('problem_user can log in and sees the Products page', async ({ page, loginPage, inventoryPage }) => {
    await test.step('Log in as problem_user with a valid password', async () => {
      await loginPage.login('problem_user', PASSWORD);
    });

    // Incorrect product images are known behavior for this user and are not asserted.
    await test.step('Verify user is redirected to the Products page', async () => {
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items).not.toHaveCount(0);
    });
  });

  test('performance_glitch_user can log in despite a slow login', async ({ page, loginPage, inventoryPage }) => {
    test.slow();

    await test.step('Log in as performance_glitch_user with a valid password', async () => {
      await loginPage.login('performance_glitch_user', PASSWORD);
    });

    await test.step('Verify user is redirected to the Products page', async () => {
      await expect(page).toHaveURL(/\/inventory\.html$/, { timeout: 15_000 });
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items).not.toHaveCount(0);
    });
  });
});
