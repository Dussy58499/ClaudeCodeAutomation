import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  protected abstract readonly path: string;
  /** Header cart button; accessible name changes with the cart state ("Cart, empty", "Cart, 1 items"). */
  readonly cartLink: Locator;
  /** Header cart item count; not rendered when the cart is empty. */
  readonly cartBadge: Locator;

  constructor(protected readonly page: Page) {
    this.cartLink = page.getByRole('button', { name: /^Cart,/ });
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
