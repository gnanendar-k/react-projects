import type { Product } from '../types'

export const CATEGORIES = ['All', 'Audio', 'Home', 'Wearables', 'Accessories'] as const

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Aurora Wireless Headphones',
    category: 'Audio',
    price: 19900,
    hue: 265,
    description:
      'Over-ear headphones with active noise cancellation, 40-hour battery life and plush memory-foam ear pads. Designed for long listening sessions.',
  },
  {
    id: 2,
    name: 'Pulse Earbuds Pro',
    category: 'Audio',
    price: 14900,
    hue: 210,
    description:
      'True wireless earbuds with adaptive EQ, wireless charging case and IPX5 sweat resistance. Your soundtrack, wherever you run.',
  },
  {
    id: 3,
    name: 'Bassline Bluetooth Speaker',
    category: 'Audio',
    price: 9900,
    hue: 190,
    description:
      'A pocket-sized speaker with surprisingly deep bass, 360° sound and 20 hours of playback. Perfect for the backyard or the beach.',
  },
  {
    id: 4,
    name: 'Zen Smart Lamp',
    category: 'Home',
    price: 8900,
    hue: 35,
    description:
      'A warm, dimmable smart lamp with color scenes and wake-up light. Syncs with your morning routine for a gentler start to the day.',
  },
  {
    id: 5,
    name: 'Aero Air Purifier',
    category: 'Home',
    price: 12900,
    hue: 160,
    description:
      'Quiet HEPA filtration for rooms up to 40m², with a real-time air-quality readout and an automatic night mode.',
  },
  {
    id: 6,
    name: 'Nimbus Drip Coffee Maker',
    category: 'Home',
    price: 15900,
    hue: 25,
    description:
      'A programmable drip brewer with a thermal carafe and a bloom cycle that pulls more flavor from every bean.',
  },
  {
    id: 7,
    name: 'Terra Fitness Watch',
    category: 'Wearables',
    price: 17900,
    hue: 120,
    description:
      'GPS, heart-rate and sleep tracking in a lightweight 28g case, with two weeks of battery and a crisp always-on display.',
  },
  {
    id: 8,
    name: 'Sway Smart Ring',
    category: 'Wearables',
    price: 24900,
    hue: 330,
    description:
      'Wearable health insights without a screen. Tracks sleep, recovery and activity 24/7 from a featherweight titanium ring.',
  },
  {
    id: 9,
    name: 'Pebble Fitness Band',
    category: 'Wearables',
    price: 6900,
    hue: 95,
    description:
      'A no-nonsense activity band with step, swim and stress tracking plus seven days of battery life.',
  },
  {
    id: 10,
    name: 'Arc USB-C Hub',
    category: 'Accessories',
    price: 4900,
    hue: 285,
    description:
      'Seven ports — HDMI, two USB-C, two USB-A and a card reader — in a slim aluminum wedge that matches your desk.',
  },
  {
    id: 11,
    name: 'Drift Wireless Charger',
    category: 'Accessories',
    price: 3900,
    hue: 45,
    description:
      'A 15W Qi2 charging stand that holds your phone upright for nightstand use and alerts, all in one tidy puck.',
  },
  {
    id: 12,
    name: 'Folded Laptop Sleeve',
    category: 'Accessories',
    price: 5900,
    hue: 200,
    description:
      'A weatherproof 14-inch sleeve with a soft wool lining and a hidden pocket for cables and chargers.',
  },
]

const byId = new Map(PRODUCTS.map((product) => [product.id, product]))

export function getProduct(id: number): Product | undefined {
  return byId.get(id)
}

export function getProductsByCategory(category: string): Product[] {
  return PRODUCTS.filter((product) => product.category === category)
}
