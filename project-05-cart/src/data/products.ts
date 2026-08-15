import type { Product } from '../types'

export const PRODUCTS: Product[] = [
  {
    id: 'laptop',
    name: 'Aurora Ultrabook 14"',
    price: 129999,
    description:
      'A 1.2kg ultrabook with a 14" 3K display, 32GB RAM and an all-day battery. Built for developers who live in the terminal.',
    category: 'Laptops',
    rating: 4.7,
    stock: 12,
  },
  {
    id: 'headphones',
    name: 'Pulse ANC Headphones',
    price: 19900,
    description:
      'Active noise cancelling over-ear headphones with 40 hours of playback and multipoint Bluetooth.',
    category: 'Audio',
    rating: 4.5,
    stock: 40,
  },
  {
    id: 'mechanical-keyboard',
    name: 'Tactile 75% Keyboard',
    price: 12900,
    description:
      'A compact 75% mechanical keyboard with hot-swappable switches and a CNC aluminium case.',
    category: 'Accessories',
    rating: 4.8,
    stock: 25,
  },
  {
    id: 'monitor',
    name: '27" QHD Monitor',
    price: 34999,
    description:
      'A 27-inch QHD IPS monitor with 100Hz refresh, USB-C power delivery and accurate factory calibration.',
    category: 'Monitors',
    rating: 4.6,
    stock: 8,
  },
  {
    id: 'mouse',
    name: 'Wireless Ergo Mouse',
    price: 4900,
    description:
      'An ergonomic wireless mouse with silent switches and an 8000mAh battery. Comfortable for long sessions.',
    category: 'Accessories',
    rating: 4.2,
    stock: 60,
  },
  {
    id: 'usb-hub',
    name: '7-in-1 USB-C Hub',
    price: 3999,
    description:
      'Seven ports in one: HDMI 4K, two USB-A 3.0, USB-C PD passthrough, SD/TF card readers and Gigabit Ethernet.',
    category: 'Accessories',
    rating: 4.3,
    stock: 80,
  },
]
