import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';
  readonly title: Locator;
  readonly items: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    // Accessible name changes with the cart state ("Cart, empty", "Cart, 1 items").
    this.cartLink = page.getByRole('button', { name: /^Cart,/ });
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  /** The inventory card of the product with the given exact name. */
  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async addToCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  /** Price text as displayed on the inventory card, e.g. "$29.99". */
  async getPrice(name: string): Promise<string> {
    return this.item(name).getByTestId('inventory-item-price').innerText();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
