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

  test('standard_user removes a product from the cart', async ({ page, loginPage, inventoryPage, cartPage }) => {
    await test.step('Log in as standard_user', async () => {
      await loginPage.goto();
      await loginPage.login('standard_user', getPassword());
    });

    await test.step(`Add "${PRODUCT}" to the cart`, async () => {
      await inventoryPage.addToCart(PRODUCT);
    });

    await test.step('Open the cart', async () => {
      await inventoryPage.openCart();

      // Precondition sanity check: the item is in the cart before it is removed.
      await expect(cartPage.item(PRODUCT)).toBeVisible();
      // Proves the badge locator matches, so the toBeHidden() check after removal is meaningful.
      await expect(cartPage.cartBadge).toHaveText('1');
    });

    await test.step(`Remove "${PRODUCT}" from the cart`, async () => {
      await cartPage.removeItem(PRODUCT);

      // Sanity check (not an acceptance criterion): removal keeps the user on the cart page.
      await expect(page).toHaveURL(/\/cart\.html$/);

      await expect(cartPage.item(PRODUCT)).toHaveCount(0);
      await expect(cartPage.cartBadge).toBeHidden();
    });
  });

  test('standard_user adds all products and sees every one in the cart', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
  }) => {
    const PRODUCT_COUNT = 6;

    await test.step('Log in as standard_user', async () => {
      await loginPage.goto();
      await loginPage.login('standard_user', getPassword());
    });

    const inventoryNames =
      await test.step(`Add all ${PRODUCT_COUNT} products on the inventory page to the cart`, async () => {
        // Waits for the inventory to render before reading names; allInnerTexts() does not retry.
        await expect(inventoryPage.items).toHaveCount(PRODUCT_COUNT);
        const names = await inventoryPage.getItemNames();

        for (const name of names) {
          await inventoryPage.addToCart(name);
        }

        // AC1: the cart badge shows 6 after adding all products.
        await expect(inventoryPage.cartBadge).toHaveText(String(PRODUCT_COUNT));
        return names;
      });

    await test.step('Open the cart', async () => {
      await inventoryPage.openCart();

      // Navigation check (not an acceptance criterion): CartPage.items shares the `inventory-item`
      // test id with the inventory page, so AC2/AC3 alone would also pass if the cart never opened.
      await expect(page).toHaveURL(/\/cart\.html$/);

      // AC2: the cart page lists exactly 6 items.
      await expect(cartPage.items).toHaveCount(PRODUCT_COUNT);
      // AC3: every product name read from the inventory page is in the cart (order not required).
      for (const name of inventoryNames) {
        await expect(cartPage.item(name), `"${name}" should be in the cart`).toBeVisible();
      }
    });
  });
});
