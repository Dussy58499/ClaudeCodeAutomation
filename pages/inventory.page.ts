import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = this.items.getByTestId('inventory-item-name');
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

  /** Names of all products currently listed, in display order. Does not wait: assert the item count first. */
  async getItemNames(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }
}
