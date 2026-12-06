import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CART_ITEM_QUANTITY,
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  addCartItem,
  calculateCartSummary,
  filterAndSortShopProducts,
  getMinProductPriceEur,
  removeCartItem,
  sanitizeCartItems,
  updateCartItemQuantity,
} from './shop';

test('SHOP_PRODUCTS covers all 4 shop categories with valid EUR variants', () => {
  for (const cat of SHOP_CATEGORIES) {
    const inCat = SHOP_PRODUCTS.filter((p) => p.category === cat);
    assert.ok(inCat.length >= 1, `Expected at least 1 product in ${cat}`);
  }
  for (const product of SHOP_PRODUCTS) {
    assert.ok(product.variants.length >= 1, `${product.id} must have variants`);
    for (const v of product.variants) {
      assert.ok(v.priceEur > 0, `${product.id}/${v.id} must have positive price`);
    }
  }
});

test('filterAndSortShopProducts filters by category and search query and sorts by price', () => {
  const booksOnly = filterAndSortShopProducts(
    SHOP_PRODUCTS,
    { category: 'books', query: '', sort: 'featured' },
    'de'
  );
  assert.equal(booksOnly.length, 8);
  assert.ok(booksOnly.every((p) => p.category === 'books'));

  const comicSearch = filterAndSortShopProducts(
    SHOP_PRODUCTS,
    { category: 'all', query: 'Quai Vier', sort: 'featured' },
    'de'
  );
  assert.equal(comicSearch.length, 1);
  assert.equal(comicSearch[0].slug, 'letzte-linie-quai-vier');

  const ascending = filterAndSortShopProducts(
    SHOP_PRODUCTS,
    { category: 'all', query: '', sort: 'price_asc' },
    'en'
  );
  for (let i = 1; i < ascending.length; i += 1) {
    assert.ok(
      getMinProductPriceEur(ascending[i - 1]) <=
        getMinProductPriceEur(ascending[i])
    );
  }
});

test('addCartItem, updateCartItemQuantity, removeCartItem and calculateCartSummary compute exact EUR totals', () => {
  let cart = addCartItem([], 'shop-book-1', 'hardcover', 1);
  cart = addCartItem(cart, 'shop-book-1', 'hardcover', 1);
  cart = addCartItem(cart, 'shop-platform-quota-pass', 'subscription', 1);

  assert.equal(cart.length, 2);
  const summary = calculateCartSummary(cart);
  // 2 × €24.00 + 1 × €25.00 = €73.00 (7300 cents)
  assert.equal(summary.itemCount, 3);
  assert.equal(summary.subtotalEur, 73);
  assert.equal(summary.subtotalCents, 7300);
  assert.equal(summary.hasPhysicalItems, true);

  cart = updateCartItemQuantity(cart, 'shop-book-1', 'hardcover', 999);
  assert.equal(cart[0].quantity, MAX_CART_ITEM_QUANTITY);

  cart = removeCartItem(cart, 'shop-book-1', 'hardcover');
  const digitalOnlySummary = calculateCartSummary(cart);
  assert.equal(digitalOnlySummary.itemCount, 1);
  assert.equal(digitalOnlySummary.subtotalEur, 25);
  assert.equal(digitalOnlySummary.hasPhysicalItems, false);
});

test('sanitizeCartItems rejects unknown products, invalid variants, and negative quantities', () => {
  const cleaned = sanitizeCartItems([
    { productId: 'does-not-exist', variantId: 'x', quantity: 2 },
    { productId: 'shop-book-1', variantId: 'fake-format', quantity: 1 },
    { productId: 'shop-book-1', variantId: 'ebook', quantity: -3 },
    { productId: 'shop-book-7', variantId: 'paperback', quantity: 2 },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].productId, 'shop-book-7');
  assert.equal(cleaned[0].variantId, 'paperback');
  assert.equal(cleaned[0].quantity, 2);
});
