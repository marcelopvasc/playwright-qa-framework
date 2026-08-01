import { config } from '../config';

export interface Credentials {
  username: string;
  password: string;
}

/** Known saucedemo products, so tests reference names symbolically. */
export const Products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  redTShirt: 'Test.allTheThings() T-Shirt (Red)',
} as const;

export type ProductName = (typeof Products)[keyof typeof Products];

/**
 * Test-data factory / builder. Central place to mint the inputs tests need,
 * with overridable defaults — keeps literal data out of the specs and makes
 * "the standard user" / "an item" explicit and reusable.
 */
export const TestData = {
  /** The valid standard user (default), overridable for negative paths. */
  standardUser(overrides: Partial<Credentials> = {}): Credentials {
    return {
      username: config.credentials.username,
      password: config.credentials.password,
      ...overrides,
    };
  },

  lockedOutUser(): Credentials {
    return { username: 'locked_out_user', password: config.credentials.password };
  },

  /** A default product to exercise the cart flow. */
  anItem(): ProductName {
    return Products.backpack;
  },
};
