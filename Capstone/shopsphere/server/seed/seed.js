require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Address = require('../models/Address');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');

const categoriesData = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Headphones, smartwatches, speakers, cameras, and everyday tech.',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Mobiles and Smartphones',
    slug: 'mobiles-and-smartphones',
    description: '5G smartphones, flagship phones, and mobile accessories.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Laptops and Computers',
    slug: 'laptops-and-computers',
    description: 'Ultrabooks, gaming laptops, monitors, and mechanical keyboards.',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    description: 'Curated seasonal apparel, footwear, and everyday essentials.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: "Men's Clothing",
    slug: 'mens-clothing',
    description: 'Casual shirts, denim jackets, chinos, and formal wear for men.',
    image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: "Women's Clothing",
    slug: 'womens-clothing',
    description: 'Dresses, tops, ethnic wear, and outerwear for women.',
    image: 'https://images.unsplash.com/photo-1483985988635-7672835363b3?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Home and Kitchen',
    slug: 'home-and-kitchen',
    description: 'Coffee makers, air fryers, cookware, and modern home decor.',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Beauty and Personal Care',
    slug: 'beauty-and-personal-care',
    description: 'Skincare serums, grooming kits, fragrances, and hair care.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Books',
    slug: 'books',
    description: 'Bestsellers, software engineering classics, fiction, and self-growth.',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Sports and Fitness',
    slug: 'sports-and-fitness',
    description: 'Yoga mats, dumbbells, running shoes, and fitness gear.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Backpacks, sunglasses, leather wallets, and analog watches.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  },
];

const buildProductsData = (catMap) => [
  // Electronics (4)
  {
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    description: 'Industry-leading active noise cancellation with 8 microphones, 30-hour battery life, multipoint Bluetooth connectivity, and crystal-clear hands-free calling.',
    price: 29990,
    discount: 18,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['electronics'],
    brand: 'Sony',
    stock: 28,
    variants: [
      { color: 'Midnight Black', stock: 18 },
      { color: 'Platinum Silver', stock: 10 },
    ],
    specifications: { Battery: '30 Hours', Connectivity: 'Bluetooth 5.2', Weight: '250g', Driver: '30mm' },
    rating: 4.8,
    reviewCount: 245,
    soldCount: 410,
    featured: true,
  },
  {
    name: 'JBL Flip 6 Portable Waterproof Bluetooth Speaker',
    description: 'Bold JBL Original Pro Sound with a 2-way speaker system, IP67 waterproof and dustproof rating, and up to 12 hours of playtime.',
    price: 11999,
    discount: 25,
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['electronics'],
    brand: 'JBL',
    stock: 42,
    variants: [
      { color: 'Ocean Blue', stock: 22 },
      { color: 'Squad Black', stock: 20 },
    ],
    specifications: { Waterproof: 'IP67', Output: '30W RMS', Playtime: '12 Hours' },
    rating: 4.6,
    reviewCount: 180,
    soldCount: 320,
    featured: false,
  },
  {
    name: 'Amazfit GTR 4 AMOLED Smart Watch with GPS',
    description: '1.43-inch HD AMOLED display, dual-band GPS tracking, 150+ sports modes, Bluetooth calling, and 14-day battery life.',
    price: 16999,
    discount: 20,
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['electronics'],
    brand: 'Amazfit',
    stock: 9,
    variants: [{ color: 'Superspeed Black', stock: 9 }],
    specifications: { Display: '1.43" AMOLED', Battery: '14 Days', WaterResistance: '5 ATM' },
    rating: 4.5,
    reviewCount: 94,
    soldCount: 145,
    featured: true,
  },
  {
    name: 'Canon EOS R50 Mirrorless Camera with 18-45mm Lens',
    description: 'Compact 24.2MP APS-C mirrorless camera with Dual Pixel CMOS AF II, 4K 30p uncropped video, and vari-angle touchscreen.',
    price: 75995,
    discount: 10,
    images: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['electronics'],
    brand: 'Canon',
    stock: 7,
    variants: [{ color: 'Black', stock: 7 }],
    specifications: { Sensor: '24.2MP APS-C', Video: '4K 30p', Mount: 'RF-S' },
    rating: 4.9,
    reviewCount: 52,
    soldCount: 64,
    featured: false,
  },

  // Mobiles and Smartphones (3)
  {
    name: 'Apple iPhone 15 (128 GB) - Dynamic Island & 48MP Camera',
    description: 'Aerospace-grade aluminum design with Ceramic Shield, A16 Bionic chip, 6.1-inch Super Retina XDR display, and USB-C.',
    price: 79900,
    discount: 12,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['mobiles-and-smartphones'],
    brand: 'Apple',
    stock: 19,
    variants: [
      { size: '128GB', color: 'Black', stock: 10 },
      { size: '256GB', color: 'Blue', stock: 9 },
    ],
    specifications: { Display: '6.1" Super Retina XDR', Processor: 'A16 Bionic', Camera: '48MP Main' },
    rating: 4.9,
    reviewCount: 512,
    soldCount: 680,
    featured: true,
  },
  {
    name: 'Samsung Galaxy S24 5G (256 GB) with Galaxy AI',
    description: 'Compact flagship with 120Hz Dynamic AMOLED 2X display, Circle to Search, Live Translate, and pro-grade triple camera.',
    price: 74999,
    discount: 15,
    images: [
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['mobiles-and-smartphones'],
    brand: 'Samsung',
    stock: 24,
    variants: [
      { size: '256GB', color: 'Onyx Black', stock: 14 },
      { size: '256GB', color: 'Cobalt Violet', stock: 10 },
    ],
    specifications: { Display: '6.2" 120Hz AMOLED', RAM: '8GB', Storage: '256GB' },
    rating: 4.7,
    reviewCount: 218,
    soldCount: 295,
    featured: true,
  },
  {
    name: 'OnePlus 12R 5G (8GB RAM, 128GB Storage)',
    description: 'Snapdragon 8 Gen 2 performance, 100W SUPERVOOC fast charging, 5500mAh battery, and 120Hz ProXDR LTPO display.',
    price: 39999,
    discount: 10,
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['mobiles-and-smartphones'],
    brand: 'OnePlus',
    stock: 35,
    variants: [
      { size: '128GB', color: 'Cool Blue', stock: 20 },
      { size: '256GB', color: 'Iron Gray', stock: 15 },
    ],
    specifications: { Chipset: 'Snapdragon 8 Gen 2', Battery: '5500mAh', Charging: '100W' },
    rating: 4.6,
    reviewCount: 310,
    soldCount: 440,
    featured: false,
  },

  // Laptops and Computers (4)
  {
    name: 'Apple MacBook Air 13" M3 Chip (8GB, 256GB SSD)',
    description: 'Supercharged by the M3 chip, fanless silent design, up to 18 hours of battery life, Liquid Retina display, and MagSafe 3.',
    price: 114900,
    discount: 8,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['laptops-and-computers'],
    brand: 'Apple',
    stock: 14,
    variants: [
      { size: '256GB', color: 'Midnight', stock: 8 },
      { size: '512GB', color: 'Starlight', stock: 6 },
    ],
    specifications: { Chip: 'Apple M3', Display: '13.6" Liquid Retina', Battery: '18 Hours' },
    rating: 4.9,
    reviewCount: 185,
    soldCount: 260,
    featured: true,
  },
  {
    name: 'ASUS ROG Strix G16 Gaming Laptop (i7 13th Gen, RTX 4060)',
    description: '16-inch FHD+ 165Hz ROG Nebula display, Intel Core i7-13650HX, NVIDIA GeForce RTX 4060 8GB, 16GB DDR5, 1TB Gen4 SSD.',
    price: 134990,
    discount: 16,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['laptops-and-computers'],
    brand: 'ASUS',
    stock: 6,
    variants: [{ size: '16GB / 1TB', color: 'Eclipse Gray', stock: 6 }],
    specifications: { GPU: 'RTX 4060 8GB', RefreshRate: '165Hz', RAM: '16GB DDR5' },
    rating: 4.7,
    reviewCount: 74,
    soldCount: 92,
    featured: false,
  },
  {
    name: 'Keychron K2 Pro Wireless Mechanical Keyboard',
    description: 'QMK/VIA programmable 75% wireless mechanical keyboard with hot-swappable tactile switches and PBT keycaps.',
    price: 9499,
    discount: 15,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['laptops-and-computers'],
    brand: 'Keychron',
    stock: 30,
    variants: [{ color: 'Carbon Black', stock: 30 }],
    specifications: { Layout: '75%', Connectivity: 'Bluetooth / USB-C', HotSwappable: 'Yes' },
    rating: 4.8,
    reviewCount: 112,
    soldCount: 195,
    featured: false,
  },
  {
    name: 'LG 27-Inch 4K UHD IPS Monitor with USB-C',
    description: 'Crisp 3840x2160 IPS display with HDR10, 99% sRGB coverage, ergonomic height-adjustable stand, and 60W USB-C power delivery.',
    price: 28999,
    discount: 22,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['laptops-and-computers'],
    brand: 'LG',
    stock: 15,
    variants: [{ size: '27 Inch', color: 'Matte Black', stock: 15 }],
    specifications: { Resolution: '3840x2160 4K', Panel: 'IPS', Ports: 'HDMI, DP, USB-C' },
    rating: 4.6,
    reviewCount: 89,
    soldCount: 130,
    featured: false,
  },

  // Fashion (3)
  {
    name: 'Nike Air Max Pulse Lifestyle Sneakers',
    description: 'Engineered for everyday street comfort with point-loaded Air cushioning, breathable mesh upper, and durable rubber waffle outsole.',
    price: 13995,
    discount: 20,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['fashion'],
    brand: 'Nike',
    stock: 32,
    variants: [
      { size: 'UK 8', color: 'Crimson Red', stock: 12 },
      { size: 'UK 9', color: 'Crimson Red', stock: 10 },
      { size: 'UK 10', color: 'Phantom White', stock: 10 },
    ],
    specifications: { Material: 'Mesh & Synthetic', Sole: 'Air Max Cushion', Closure: 'Lace-Up' },
    rating: 4.7,
    reviewCount: 164,
    soldCount: 270,
    featured: true,
  },
  {
    name: 'Adidas Originals Classic Canvas Tote & Sneaker Combo',
    description: 'Timeless court-inspired silhouette crafted with sustainable synthetic leather and plush Cloudfoam comfort sockliner.',
    price: 6999,
    discount: 30,
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['fashion'],
    brand: 'Adidas',
    stock: 40,
    variants: [
      { size: 'UK 7', color: 'Cloud White', stock: 15 },
      { size: 'UK 8', color: 'Cloud White', stock: 15 },
      { size: 'UK 9', color: 'Core Black', stock: 10 },
    ],
    specifications: { Upper: 'Synthetic Leather', Fit: 'Regular' },
    rating: 4.4,
    reviewCount: 98,
    soldCount: 185,
    featured: false,
  },
  {
    name: 'Puma Unisex Motorsport Hooded Sweatshirt',
    description: 'Soft French terry cotton-blend hoodie with ribbed cuffs, kangaroo pocket, and minimalist embroidered emblem.',
    price: 3999,
    discount: 35,
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['fashion'],
    brand: 'Puma',
    stock: 0, // Out of stock demo item
    variants: [
      { size: 'M', color: 'Charcoal', stock: 0 },
      { size: 'L', color: 'Charcoal', stock: 0 },
    ],
    specifications: { Fabric: '80% Cotton, 20% Polyester', Care: 'Machine Wash' },
    rating: 4.3,
    reviewCount: 65,
    soldCount: 210,
    featured: false,
  },

  // Men's Clothing (3)
  {
    name: "Levi's Men's Slim Fit Indigo Denim Jacket",
    description: 'Iconic trucker jacket tailored in rigid-look stretch denim with buttoned flap chest pockets and timeless wash.',
    price: 4999,
    discount: 25,
    images: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['mens-clothing'],
    brand: "Levi's",
    stock: 25,
    variants: [
      { size: 'M', color: 'Indigo Wash', stock: 10 },
      { size: 'L', color: 'Indigo Wash', stock: 10 },
      { size: 'XL', color: 'Indigo Wash', stock: 5 },
    ],
    specifications: { Material: '99% Cotton, 1% Elastane', Fit: 'Slim Fit' },
    rating: 4.6,
    reviewCount: 142,
    soldCount: 230,
    featured: true,
  },
  {
    name: 'Allen Solly Men Cotton Oxford Casual Shirt',
    description: 'Breathable 100% combed cotton Oxford button-down shirt ideal for smart-casual office days and weekend outings.',
    price: 2199,
    discount: 30,
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['mens-clothing'],
    brand: 'Allen Solly',
    stock: 55,
    variants: [
      { size: 'M', color: 'Sky Blue', stock: 20 },
      { size: 'L', color: 'Sky Blue', stock: 20 },
      { size: 'XL', color: 'White', stock: 15 },
    ],
    specifications: { Fabric: '100% Cotton', Collar: 'Button-Down', Sleeve: 'Full Sleeve' },
    rating: 4.4,
    reviewCount: 205,
    soldCount: 380,
    featured: false,
  },
  {
    name: 'U.S. Polo Assn. Men Stretch Chino Trousers',
    description: 'Tailored tapered-fit chinos crafted from soft twill with 2% elastane for all-day stretch comfort.',
    price: 2599,
    discount: 20,
    images: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['mens-clothing'],
    brand: 'U.S. Polo Assn.',
    stock: 38,
    variants: [
      { size: '30', color: 'Olive Khaki', stock: 12 },
      { size: '32', color: 'Olive Khaki', stock: 16 },
      { size: '34', color: 'Navy', stock: 10 },
    ],
    specifications: { Fit: 'Tapered Slim', Fabric: 'Cotton Twill' },
    rating: 4.5,
    reviewCount: 118,
    soldCount: 190,
    featured: false,
  },

  // Women's Clothing (3)
  {
    name: 'Zara Floral Midi Wrap Dress',
    description: 'Lightweight flowy viscose midi dress featuring a flattering wrap silhouette, tie waist, and delicate botanical print.',
    price: 3990,
    discount: 20,
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['womens-clothing'],
    brand: 'Zara',
    stock: 22,
    variants: [
      { size: 'S', color: 'Blush Floral', stock: 8 },
      { size: 'M', color: 'Blush Floral', stock: 8 },
      { size: 'L', color: 'Emerald', stock: 6 },
    ],
    specifications: { Length: 'Midi', Fabric: '100% Viscose', Neckline: 'V-Neck' },
    rating: 4.7,
    reviewCount: 134,
    soldCount: 245,
    featured: true,
  },
  {
    name: 'Mango Women Tailored Wool-Blend Blazer',
    description: 'Structured single-breasted blazer with notched lapels, welt pockets, and satin lining for effortless office layering.',
    price: 5990,
    discount: 15,
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['womens-clothing'],
    brand: 'Mango',
    stock: 16,
    variants: [
      { size: 'S', color: 'Camel Beige', stock: 6 },
      { size: 'M', color: 'Camel Beige', stock: 10 },
    ],
    specifications: { Fit: 'Structured Regular', Closure: 'Single Button' },
    rating: 4.6,
    reviewCount: 77,
    soldCount: 115,
    featured: false,
  },
  {
    name: 'Fabindia Cotton Chikankari Straight Kurta',
    description: 'Handcrafted breathable pure cotton kurta with intricate Lucknowi Chikankari embroidery and side slits.',
    price: 2499,
    discount: 10,
    images: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['womens-clothing'],
    brand: 'Fabindia',
    stock: 30,
    variants: [
      { size: 'S', color: 'Ivory White', stock: 10 },
      { size: 'M', color: 'Ivory White', stock: 10 },
      { size: 'L', color: 'Pastel Mint', stock: 10 },
    ],
    specifications: { Fabric: '100% Cotton', Craft: 'Chikankari' },
    rating: 4.8,
    reviewCount: 160,
    soldCount: 290,
    featured: false,
  },

  // Home and Kitchen (3)
  {
    name: 'Philips Digital Air Fryer HD9252 (4.1L, Rapid Air Tech)',
    description: 'Fry, bake, grill, and roast with up to 90% less fat using Rapid Air technology and 7 preset touch-screen cooking modes.',
    price: 11995,
    discount: 28,
    images: [
      'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['home-and-kitchen'],
    brand: 'Philips',
    stock: 21,
    variants: [{ color: 'Matte Black', stock: 21 }],
    specifications: { Capacity: '4.1 Litres', Power: '1400W', Presets: '7 Touch Presets' },
    rating: 4.7,
    reviewCount: 342,
    soldCount: 510,
    featured: true,
  },
  {
    name: 'DeLonghi Dedica Arte Espresso & Cappuccino Maker',
    description: 'Slim 15-bar stainless steel espresso machine with My LatteArt steam wand for barista-grade microfoam at home.',
    price: 24990,
    discount: 15,
    images: [
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['home-and-kitchen'],
    brand: 'DeLonghi',
    stock: 8,
    variants: [{ color: 'Brushed Steel', stock: 8 }],
    specifications: { Pressure: '15 Bar', Body: 'Stainless Steel', Width: '15 cm' },
    rating: 4.8,
    reviewCount: 88,
    soldCount: 105,
    featured: false,
  },
  {
    name: 'Prestige Tri-Ply Stainless Steel Cookware Set (3-Piece)',
    description: 'Induction-compatible heavy-gauge tri-ply fry pan, kadai with glass lid, and saucepan for even heat distribution.',
    price: 4995,
    discount: 32,
    images: [
      'https://images.unsplash.com/photo-1584990347449-a8f8f53f4b4f?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['home-and-kitchen'],
    brand: 'Prestige',
    stock: 34,
    variants: [{ color: 'Silver', stock: 34 }],
    specifications: { Pieces: '3', Compatibility: 'Gas & Induction' },
    rating: 4.5,
    reviewCount: 215,
    soldCount: 340,
    featured: false,
  },

  // Beauty and Personal Care (3)
  {
    name: 'Minimalist 10% Niacinamide + Zinc Face Serum (30ml)',
    description: 'Clinically proven daily serum that reduces blemishes, balances sebum production, and strengthens the skin barrier.',
    price: 599,
    discount: 10,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['beauty-and-personal-care'],
    brand: 'Minimalist',
    stock: 85,
    variants: [{ size: '30ml', stock: 85 }],
    specifications: { SkinType: 'All Skin Types', KeyIngredient: '10% Niacinamide' },
    rating: 4.6,
    reviewCount: 490,
    soldCount: 820,
    featured: false,
  },
  {
    name: 'Philips OneBlade Hybrid Beard Trimmer & Shaver',
    description: 'Trim, edge, and shave any length of hair effortlessly with dual-sided blade technology and 45-minute rechargeable battery.',
    price: 2199,
    discount: 18,
    images: [
      'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['beauty-and-personal-care'],
    brand: 'Philips',
    stock: 44,
    variants: [{ color: 'Lime & Charcoal', stock: 44 }],
    specifications: { Usage: 'Wet & Dry', Runtime: '45 mins' },
    rating: 4.5,
    reviewCount: 312,
    soldCount: 470,
    featured: false,
  },
  {
    name: 'Forest Essentials Kashmiri Saffron & Neem Facial Cleanser',
    description: 'Ayurvedic sulfate-free facial cleanser enriched with pure Kashmiri saffron, neem, and rosewater.',
    price: 1575,
    discount: 5,
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['beauty-and-personal-care'],
    brand: 'Forest Essentials',
    stock: 27,
    variants: [{ size: '200ml', stock: 27 }],
    specifications: { Volume: '200ml', SulfateFree: 'Yes' },
    rating: 4.8,
    reviewCount: 129,
    soldCount: 175,
    featured: false,
  },

  // Books (3)
  {
    name: 'Atomic Habits by James Clear (Hardcover)',
    description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. #1 New York Times Bestseller.',
    price: 799,
    discount: 35,
    images: [
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['books'],
    brand: 'Penguin Random House',
    stock: 110,
    variants: [{ size: 'Hardcover', stock: 110 }],
    specifications: { Pages: '320', Language: 'English', ISBN: '978-1847941831' },
    rating: 4.9,
    reviewCount: 1240,
    soldCount: 1950,
    featured: true,
  },
  {
    name: 'Designing Data-Intensive Applications by Martin Kleppmann',
    description: 'The Big Ideas Behind Reliable, Scalable, and Maintainable Systems — essential reading for full-stack and backend engineers.',
    price: 2450,
    discount: 20,
    images: [
      'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['books'],
    brand: "O'Reilly Media",
    stock: 36,
    variants: [{ size: 'Paperback', stock: 36 }],
    specifications: { Pages: '616', Publisher: "O'Reilly" },
    rating: 4.9,
    reviewCount: 410,
    soldCount: 540,
    featured: false,
  },
  {
    name: 'The Psychology of Money by Morgan Housel',
    description: 'Timeless lessons on wealth, greed, and happiness through 19 short stories exploring how people think about money.',
    price: 499,
    discount: 30,
    images: [
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['books'],
    brand: 'Jaico Publishing',
    stock: 95,
    variants: [{ size: 'Paperback', stock: 95 }],
    specifications: { Pages: '252', Language: 'English' },
    rating: 4.8,
    reviewCount: 890,
    soldCount: 1420,
    featured: false,
  },

  // Sports and Fitness (3)
  {
    name: 'Decathlon Domyos Adjustable Cast Iron Dumbbell Set (20 kg)',
    description: 'Versatile 20kg home strength training kit with knurled chrome bars, spinlock collars, and durable cast-iron weight plates.',
    price: 4499,
    discount: 15,
    images: [
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['sports-and-fitness'],
    brand: 'Decathlon',
    stock: 18,
    variants: [{ size: '20 kg Kit', color: 'Black', stock: 18 }],
    specifications: { Weight: '20 kg', Material: 'Cast Iron' },
    rating: 4.7,
    reviewCount: 154,
    soldCount: 225,
    featured: false,
  },
  {
    name: 'Boldfit 6mm TPE Anti-Skid Yoga & Exercise Mat',
    description: 'Eco-friendly high-density TPE yoga mat with alignment lines, dual-texture non-slip grip, and carrying strap.',
    price: 1299,
    discount: 38,
    images: [
      'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['sports-and-fitness'],
    brand: 'Boldfit',
    stock: 60,
    variants: [
      { color: 'Navy Blue', stock: 35 },
      { color: 'Teal Green', stock: 25 },
    ],
    specifications: { Thickness: '6mm', Material: 'TPE Foam' },
    rating: 4.5,
    reviewCount: 280,
    soldCount: 460,
    featured: false,
  },
  {
    name: 'ASICS Gel-Nimbus 26 Running Shoes',
    description: 'Maximum cushioning road running shoes featuring FF BLAST PLUS ECO foam and PureGEL rearfoot technology.',
    price: 15999,
    discount: 20,
    images: [
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['sports-and-fitness'],
    brand: 'ASICS',
    stock: 12,
    variants: [
      { size: 'UK 8', color: 'Electric Blue', stock: 6 },
      { size: 'UK 9', color: 'Electric Blue', stock: 6 },
    ],
    specifications: { Cushioning: 'PureGEL + FF Blast+', Surface: 'Road' },
    rating: 4.8,
    reviewCount: 92,
    soldCount: 118,
    featured: true,
  },

  // Accessories (2)
  {
    name: 'Fossil Grant Chronograph Genuine Leather Watch',
    description: 'Classic 44mm stainless steel chronograph watch with Roman numeral markers and rich dark brown genuine leather strap.',
    price: 12495,
    discount: 25,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['accessories'],
    brand: 'Fossil',
    stock: 17,
    variants: [{ color: 'Dark Brown / Navy', stock: 17 }],
    specifications: { CaseSize: '44mm', WaterResistance: '5 ATM', Movement: 'Quartz' },
    rating: 4.7,
    reviewCount: 210,
    soldCount: 305,
    featured: true,
  },
  {
    name: 'Wildcraft 32L Laptop Backpack with Rain Cover',
    description: 'Ergonomic padded 15.6-inch laptop compartment, 3 spacious main sections, bottle pockets, and integrated rain cover.',
    price: 2299,
    discount: 30,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    ],
    categoryId: catMap['accessories'],
    brand: 'Wildcraft',
    stock: 48,
    variants: [
      { color: 'Midnight Navy', stock: 28 },
      { color: 'Graphite Black', stock: 20 },
    ],
    specifications: { Capacity: '32 Litres', LaptopSize: 'Up to 15.6"' },
    rating: 4.5,
    reviewCount: 340,
    soldCount: 520,
    featured: false,
  },
];

const seedDatabase = async () => {
  try {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Database seeding is disabled in production.');
    }
    if (process.env.SEED_CONFIRM !== 'YES_I_UNDERSTAND') {
      throw new Error('Seeding deletes existing ShopSphere data. Set SEED_CONFIRM=YES_I_UNDERSTAND in your local server/.env only after confirming the target database is disposable.');
    }
    await connectDB();

    console.log('Clearing existing collections...');
    await Promise.all([
      Order.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Address.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 1. Seed Users (Admin seeding strictly guarded for development only)
    const salt = await bcrypt.genSalt(10);
    const customerPass = process.env.DEMO_CUSTOMER_PASSWORD || 'Customer@123456';
    const customerHash = await bcrypt.hash(customerPass, salt);

    const customer = await User.create({
      name: 'Aarav Sharma',
      email: 'customer@shopsphere.demo',
      passwordHash: customerHash,
      role: 'customer',
      phone: '+91 9876543210',
    });

    if (process.env.NODE_ENV !== 'production' && process.env.ALLOW_ADMIN_SEED === 'true') {
      const adminPass = process.env.DEMO_ADMIN_PASSWORD || 'Admin@123456';
      const adminHash = await bcrypt.hash(adminPass, salt);
      await User.create({
        name: 'ShopSphere Admin',
        email: 'admin@shopsphere.demo',
        passwordHash: adminHash,
        role: 'admin',
        phone: '+91 9000000001',
      });
      console.log('Development Admin account seeded: admin@shopsphere.demo');
    }

    // 2. Seed Customer Address
    const savedAddress = await Address.create({
      userId: customer._id,
      fullName: 'Aarav Sharma',
      mobile: '9876543210',
      houseDetails: 'Flat 402, Emerald Heights',
      street: 'MG Road',
      locality: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India',
      isDefault: true,
    });

    // 3. Seed Categories
    const createdCategories = await Category.insertMany(categoriesData);
    const catMap = {};
    createdCategories.forEach((c) => {
      catMap[c.slug] = c._id;
    });
    console.log(`Seeded ${createdCategories.length} categories.`);

    // 4. Seed Products
    const productsData = buildProductsData(catMap);
    const createdProducts = await Product.insertMany(productsData);
    console.log(`Seeded ${createdProducts.length} products.`);

    // 5. Seed Sample Orders for Customer & Analytics
    const p1 = createdProducts[0]; // Sony Headphones
    const p2 = createdProducts[26]; // Atomic Habits
    const p3 = createdProducts[4]; // iPhone 15

    const addrSnap = {
      fullName: savedAddress.fullName,
      mobile: savedAddress.mobile,
      houseDetails: savedAddress.houseDetails,
      street: savedAddress.street,
      locality: savedAddress.locality,
      city: savedAddress.city,
      state: savedAddress.state,
      postalCode: savedAddress.postalCode,
      country: savedAddress.country,
    };

    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 14);
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 10);

    await Order.insertMany([
      {
        userId: customer._id,
        orderReference: 'SS-100241-8812',
        addressSnapshot: addrSnap,
        itemsSnapshot: [
          {
            productId: p1._id,
            name: p1.name,
            brand: p1.brand,
            image: p1.images[0],
            unitPrice: p1.price,
            discount: p1.discount,
            discountedUnitPrice: 24591.8,
            quantity: 1,
            lineTotal: 24591.8,
            selectedVariant: { size: '', color: 'Midnight Black' },
          },
        ],
        subtotal: 29990,
        discount: 5398.2,
        shipping: 0,
        total: 24591.8,
        paymentMethod: 'MockUPI',
        paymentStatus: 'Paid',
        paymentTransactionRef: 'TXN-UPI-99210-A1B2C3',
        orderStatus: 'Delivered',
        statusHistory: [
          { status: 'Confirmed', note: 'Order confirmed via MockUPI.', updatedAt: twoMonthsAgo },
          { status: 'Shipped', note: 'Dispatched via Express Courier.', updatedAt: twoMonthsAgo },
          { status: 'Delivered', note: 'Delivered to customer.', updatedAt: twoMonthsAgo },
        ],
        createdAt: twoMonthsAgo,
        updatedAt: twoMonthsAgo,
      },
      {
        userId: customer._id,
        orderReference: 'SS-100589-4410',
        addressSnapshot: addrSnap,
        itemsSnapshot: [
          {
            productId: p2._id,
            name: p2.name,
            brand: p2.brand,
            image: p2.images[0],
            unitPrice: p2.price,
            discount: p2.discount,
            discountedUnitPrice: 519.35,
            quantity: 2,
            lineTotal: 1038.7,
            selectedVariant: { size: 'Hardcover', color: '' },
          },
        ],
        subtotal: 1598,
        discount: 559.3,
        shipping: 0,
        total: 1038.7,
        paymentMethod: 'MockCard',
        paymentStatus: 'Paid',
        paymentTransactionRef: 'TXN-CARD-88121-X9Y8Z7',
        orderStatus: 'Shipped',
        statusHistory: [
          { status: 'Confirmed', note: 'Order confirmed via MockCard.', updatedAt: lastMonth },
          { status: 'Shipped', note: 'In transit to Bengaluru hub.', updatedAt: lastMonth },
        ],
        createdAt: lastMonth,
        updatedAt: lastMonth,
      },
      {
        userId: customer._id,
        orderReference: 'SS-100912-3305',
        addressSnapshot: addrSnap,
        itemsSnapshot: [
          {
            productId: p3._id,
            name: p3.name,
            brand: p3.brand,
            image: p3.images[0],
            unitPrice: p3.price,
            discount: p3.discount,
            discountedUnitPrice: 70312,
            quantity: 1,
            lineTotal: 70312,
            selectedVariant: { size: '128GB', color: 'Black' },
          },
        ],
        subtotal: 79900,
        discount: 9588,
        shipping: 0,
        total: 70312,
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        paymentTransactionRef: 'TXN-COD-77101-K4L5M6',
        orderStatus: 'Placed',
        statusHistory: [
          { status: 'Placed', note: 'Order placed with Cash on Delivery.', updatedAt: now },
        ],
        createdAt: now,
        updatedAt: now,
      },
    ]);

    console.log('Seeded 3 sample orders.');
    console.log('Database seeding completed successfully!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
