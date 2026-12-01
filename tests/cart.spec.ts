import { test, expect } from '../fixtures/test';
import { getPassword } from '../fixtures/credentials';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Cart', () => {
  test('standard_user adds a product and sees it in the cart', async ({ page, loginPage, inventoryPage, cartPage }) => {
    await test.step('Log in as standard_user', async () => {
      await loginPage.goto();
      await loginPage.login('standard_user', getPassword());
    });

    const inventoryPrice = await test.step(`Add "${PRODUCT}" to the cart`, async () => {
      const price = await inventoryPage.getPrice(PRODUCT);
      await inventoryPage.addToCart(PRODUCT);
      await expect(inventoryPage.cartBadge).toHaveText('1');
      return price;
    });

    await test.step('Open the cart', async () => {
      await inventoryPage.openCart();

      // Navigation check (not an acceptance criterion): confirms the cart page opened.
      await expect(page).toHaveURL(/\/cart\.html$/);
      await expect(cartPage.items).toHaveCount(1);
      await expect(cartPage.itemNames).toHaveText([PRODUCT]);
      await expect(cartPage.itemPrices).toHaveText([inventoryPrice]);
    });
  });
});
