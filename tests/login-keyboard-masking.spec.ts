import { test, expect } from '../fixtures/test';
import { getPassword } from '../fixtures/credentials';

// KAN-5: Login using Enter key and password field masking
const PASSWORD = getPassword();

test.describe('Login form behavior (KAN-5)', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('user can log in by pressing Enter', async ({ page, loginPage, inventoryPage }) => {
    await test.step('Enter valid username and password', async () => {
      await loginPage.usernameInput.fill('standard_user');
      await loginPage.passwordInput.fill(PASSWORD);
    });

    await test.step('Press Enter', async () => {
      await loginPage.passwordInput.press('Enter');
    });

    await test.step('Verify user is logged in, same as clicking Login', async () => {
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items.first()).toBeVisible();
    });
  });

  test('password characters are masked', async ({ loginPage }) => {
    await test.step('Enter password in Password field', async () => {
      await loginPage.passwordInput.fill(PASSWORD);
    });

    await test.step('Verify password is displayed as dots and is not visible', async () => {
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(loginPage.passwordInput).toHaveValue(PASSWORD);
    });
  });
});
