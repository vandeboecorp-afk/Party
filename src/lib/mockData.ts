/**
 * Mock/fallback data for development without a live WooCommerce backend.
 * Enable by setting VITE_USE_MOCK_DATA=true in .env
 *
 * All images use placehold.co with realistic party store colors.
 * Replace with real WooCommerce data once the API connection is live.
 */

import type { WCProduct, WCProductCategory, WCCart } from './types';

const PRICE = (dollars: number) => String(dollars * 100); // Store API uses cents

export const mockCategories: WCProductCategory[] = [
  {
    id: 1, name: 'Balloons', slug: 'balloons', description: 'Latex, foil, and specialty balloons for every occasion.',
    parent: 0, count: 48,
    image: { id: 1, src: 'https://placehold.co/400x300/E91E8C/white?text=Balloons', name: 'Balloons', alt: 'Balloons' },
  },
  {
    id: 2, name: 'Balloon Bouquets', slug: 'balloon-bouquets', description: 'Pre-made and custom balloon bouquets.',
    parent: 1, count: 24,
    image: { id: 2, src: 'https://placehold.co/400x300/9C27B0/white?text=Balloon+Bouquets', name: 'Balloon Bouquets', alt: 'Balloon Bouquets' },
  },
  {
    id: 3, name: 'Birthdays', slug: 'birthdays', description: 'Everything you need for a perfect birthday celebration.',
    parent: 0, count: 62,
    image: { id: 3, src: 'https://placehold.co/400x300/FFC107/333?text=Birthdays', name: 'Birthdays', alt: 'Birthday supplies' },
  },
  {
    id: 4, name: 'Party Supplies', slug: 'party-supplies', description: 'Tableware, decorations, and essentials.',
    parent: 0, count: 85,
    image: { id: 4, src: 'https://placehold.co/400x300/1E88E5/white?text=Party+Supplies', name: 'Party Supplies', alt: 'Party supplies' },
  },
  {
    id: 5, name: 'Costumes', slug: 'costumes', description: 'Costumes for kids and adults for any occasion.',
    parent: 0, count: 33,
    image: { id: 5, src: 'https://placehold.co/400x300/FF5722/white?text=Costumes', name: 'Costumes', alt: 'Costumes' },
  },
  {
    id: 6, name: 'Seasonal', slug: 'seasonal', description: 'Holiday and seasonal party supplies.',
    parent: 0, count: 40,
    image: { id: 6, src: 'https://placehold.co/400x300/4CAF50/white?text=Seasonal', name: 'Seasonal', alt: 'Seasonal' },
  },
  {
    id: 7, name: 'Shop by Color', slug: 'shop-by-color', description: 'Find the perfect color for your party theme.',
    parent: 0, count: 120,
    image: { id: 7, src: 'https://placehold.co/400x300/E91E8C/white?text=Shop+by+Color', name: 'Shop by Color', alt: 'Shop by color' },
  },
  {
    id: 8, name: 'Graduation', slug: 'graduation', description: 'Celebrate the graduate with our full collection.',
    parent: 0, count: 28,
    image: { id: 8, src: 'https://placehold.co/400x300/1565C0/white?text=Graduation', name: 'Graduation', alt: 'Graduation' },
  },
  {
    id: 9, name: 'Custom Printing', slug: 'custom-printing', description: 'Custom banners, signs, and personalized items.',
    parent: 0, count: 15,
    image: { id: 9, src: 'https://placehold.co/400x300/009688/white?text=Custom+Printing', name: 'Custom Printing', alt: 'Custom printing' },
  },
  {
    id: 10, name: 'Piñatas', slug: 'pinatas', description: 'Traditional and pull-string piñatas in every shape.',
    parent: 4, count: 18,
    image: { id: 10, src: 'https://placehold.co/400x300/FF5722/white?text=Pi%C3%B1atas', name: 'Piñatas', alt: 'Piñatas' },
  },
];

const makeProduct = (
  id: number,
  name: string,
  slug: string,
  price: number,
  regularPrice: number,
  categories: WCProductCategory[],
  imageColor: string,
  type: WCProduct['type'] = 'simple',
  rating = '4.5',
  reviewCount = 12,
): WCProduct => ({
  id,
  name,
  slug,
  permalink: `${import.meta.env.VITE_WC_BASE_URL || 'https://partyplanetbrandon.com'}/product/${slug}`,
  type,
  description: `<p>Beautiful ${name.toLowerCase()} perfect for your next celebration. High quality and ready to ship to Brandon, FL and surrounding Tampa Bay areas.</p>`,
  short_description: `High-quality ${name.toLowerCase()} for your celebration needs.`,
  sku: `PPB-${id.toString().padStart(4, '0')}`,
  prices: {
    price: PRICE(price),
    regular_price: PRICE(regularPrice),
    sale_price: price < regularPrice ? PRICE(price) : '',
    price_range: type === 'variable'
      ? { min_amount: PRICE(price), max_amount: PRICE(regularPrice + 10) }
      : null,
    currency_code: 'USD',
    currency_symbol: '$',
    currency_minor_unit: 2,
    currency_decimal_separator: '.',
    currency_thousand_separator: ',',
    currency_prefix: '$',
    currency_suffix: '',
  },
  on_sale: price < regularPrice,
  purchasable: true,
  is_in_stock: true,
  is_on_backorder: false,
  has_options: type === 'variable',
  virtual: false,
  downloadable: false,
  categories,
  images: [
    {
      id: id * 10,
      src: `https://placehold.co/600x600/${imageColor.replace('#', '')}/white?text=${encodeURIComponent(name)}`,
      name,
      alt: name,
    },
  ],
  variations: type === 'variable' ? [
    { id: id * 100 + 1, attributes: [{ attribute: 'pa_size', value: 'small' }] },
    { id: id * 100 + 2, attributes: [{ attribute: 'pa_size', value: 'large' }] },
  ] : [],
  attributes: type === 'variable' ? [
    {
      id: 1, name: 'Size', taxonomy: 'pa_size', has_variations: true,
      terms: [
        { id: 1, name: 'Small', slug: 'small' },
        { id: 2, name: 'Large', slug: 'large' },
      ],
    },
  ] : [],
  average_rating: rating,
  review_count: reviewCount,
  add_to_cart: {
    text: type === 'simple' ? 'Add to cart' : 'Select options',
    description: '',
    url: `${import.meta.env.VITE_WC_BASE_URL || 'https://partyplanetbrandon.com'}/?add-to-cart=${id}`,
    minimum: 1,
    maximum: 999,
    multiple_of: 1,
  },
});

const [balloonCat] = mockCategories;
const [, bouquetCat] = mockCategories;
const [,, birthdayCat] = mockCategories;
const [,,, partySupplyCat] = mockCategories;
const [,,,, costumeCat] = mockCategories;

export const mockProducts: WCProduct[] = [
  makeProduct(1, '11" Latex Balloon Assortment (12pk)', 'latex-balloon-assortment-12pk', 4.99, 4.99, [balloonCat], 'E91E8C'),
  makeProduct(2, 'Jumbo 36" Latex Balloon', 'jumbo-36-latex-balloon', 12.99, 14.99, [balloonCat], 'C2185B', 'simple', '4.8', 24),
  makeProduct(3, 'Birthday Balloon Bouquet — 5 Balloons', 'birthday-balloon-bouquet-5', 19.99, 24.99, [balloonCat, bouquetCat], '9C27B0', 'simple', '4.9', 38),
  makeProduct(4, 'Happy Birthday Banner', 'happy-birthday-banner', 5.99, 5.99, [birthdayCat, partySupplyCat], 'FFC107', 'simple', '4.6', 55),
  makeProduct(5, 'Birthday Tableware Set (8 guests)', 'birthday-tableware-set-8', 14.99, 18.99, [birthdayCat, partySupplyCat], '1E88E5', 'variable', '4.7', 18),
  makeProduct(6, 'Foil Star Balloon Bouquet', 'foil-star-balloon-bouquet', 22.99, 26.99, [balloonCat, bouquetCat], 'FFD700', 'simple', '4.8', 15),
  makeProduct(7, 'Graduation Cap & Gown Balloon Set', 'graduation-balloon-set', 16.99, 16.99, [mockCategories[7]], '1565C0', 'simple', '4.5', 9),
  makeProduct(8, 'Superhero Costume — Kids', 'superhero-costume-kids', 29.99, 34.99, [costumeCat], 'FF5722', 'variable', '4.4', 22),
  makeProduct(9, 'Princess Costume Set', 'princess-costume-set', 27.99, 32.99, [costumeCat], 'F48FB1', 'variable', '4.6', 17),
  makeProduct(10, 'Star Piñata', 'star-pinata', 13.99, 13.99, [partySupplyCat, mockCategories[9]], 'FFC107', 'simple', '4.7', 31),
  makeProduct(11, 'Balloon Arch Kit (100 balloons)', 'balloon-arch-kit-100', 34.99, 39.99, [balloonCat], 'E91E8C', 'simple', '4.9', 47),
  makeProduct(12, 'Custom Photo Banner', 'custom-photo-banner', 24.99, 24.99, [mockCategories[8]], '009688', 'simple', '4.8', 63),
  makeProduct(13, 'Party Horn Assortment (12pk)', 'party-horn-assortment-12pk', 6.99, 6.99, [partySupplyCat], '4CAF50', 'simple', '4.3', 28),
  makeProduct(14, 'Giant Number Balloon "1"', 'giant-number-balloon-1', 8.99, 8.99, [balloonCat], '9C27B0', 'simple', '4.6', 41),
  makeProduct(15, 'Rainbow Balloon Garland Kit', 'rainbow-balloon-garland-kit', 29.99, 34.99, [balloonCat], 'E91E8C', 'simple', '5.0', 19),
  makeProduct(16, 'Confetti Cannon (3pk)', 'confetti-cannon-3pk', 9.99, 12.99, [partySupplyCat], '1E88E5', 'simple', '4.5', 33),
];

export const mockCart: WCCart = {
  coupons: [],
  shipping_rates: [],
  shipping_address: {},
  billing_address: {},
  items: [],
  items_count: 0,
  items_weight: 0,
  cross_sells: [],
  needs_payment: false,
  needs_shipping: false,
  has_calculated_shipping: false,
  fees: [],
  totals: {
    total_items: '0',
    total_items_tax: '0',
    total_fees: '0',
    total_fees_tax: '0',
    total_discount: '0',
    total_discount_tax: '0',
    total_shipping: '0',
    total_shipping_tax: '0',
    total_price: '0',
    total_tax: '0',
    tax_lines: [],
    currency_code: 'USD',
    currency_symbol: '$',
    currency_minor_unit: 2,
    currency_decimal_separator: '.',
    currency_thousand_separator: ',',
    currency_prefix: '$',
    currency_suffix: '',
  },
  errors: [],
  payment_requirements: ['products'],
};
