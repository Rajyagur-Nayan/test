import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { ROLES } from '../constants/roles.js';

const SEED_PRODUCTS = [
  {
    name: 'Studio One Wireless Headphones',
    sku: 'MRD-AUD-101',
    brand: 'Meridian Audio',
    category: 'Audio',
    price: 299,
    compareAtPrice: 349,
    stock: 24,
    featured: true,
    rating: 4.9,
    numReviews: 142,
    image: '/images/products/studio-one-headphones.jpg',
    description:
      'Precision-tuned over-ear headphones with adaptive active noise cancellation, 40-hour battery life, and machined aluminum hinges designed for long listening sessions.',
  },
  {
    name: 'Tactile Mechanical Keyboard 75%',
    sku: 'MRD-WRK-201',
    brand: 'Meridian Desk',
    category: 'Workspace',
    price: 189,
    compareAtPrice: null,
    stock: 18,
    featured: true,
    rating: 4.8,
    numReviews: 98,
    image: '/images/products/mechanical-keyboard.jpg',
    description:
      'Hot-swappable wireless mechanical keyboard housed in CNC anodized aluminum with gasket mount acoustics and double-shot PBT keycaps.',
  },
  {
    name: 'Arc Architectural Desk Lamp',
    sku: 'MRD-LGT-301',
    brand: 'Meridian Home',
    category: 'Lighting',
    price: 145,
    compareAtPrice: 175,
    stock: 32,
    featured: true,
    rating: 4.7,
    numReviews: 64,
    image: '/images/products/arc-desk-lamp.jpg',
    description:
      'Dimmable warm-to-daylight LED task lamp with counterbalanced steel arm and matte powder-coated finish.',
  },
  {
    name: 'Minimalist Chronograph Watch',
    sku: 'MRD-ACC-401',
    brand: 'Meridian Atelier',
    category: 'Accessories',
    price: 225,
    compareAtPrice: 265,
    stock: 15,
    featured: true,
    rating: 4.9,
    numReviews: 211,
    image: '/images/products/chronograph-watch.jpg',
    description:
      'Sapphire crystal dress watch powered by Swiss quartz movement, paired with vegetable-tanned Italian leather strap.',
  },
  {
    name: 'Everyday Commuter Backpack 22L',
    sku: 'MRD-CRY-501',
    brand: 'Meridian Carry',
    category: 'Carry',
    price: 165,
    compareAtPrice: null,
    stock: 27,
    featured: true,
    rating: 4.8,
    numReviews: 127,
    image: '/images/products/commuter-backpack.jpg',
    description:
      'Weather-resistant ballistic nylon pack with suspended 16-inch laptop sleeve, magnetic sternum strap, and quick-access organizer pockets.',
  },
  {
    name: 'Matte Ceramic Pour-Over Set',
    sku: 'MRD-HOM-601',
    brand: 'Meridian Home',
    category: 'Home',
    price: 78,
    compareAtPrice: 92,
    stock: 40,
    featured: true,
    rating: 4.7,
    numReviews: 83,
    image: '/images/products/ceramic-pourover-set.jpg',
    description:
      'Wheel-thrown stoneware coffee dripper and insulated carafe finished in a satin charcoal glaze for clean morning rituals.',
  },
  {
    name: 'Reference Bluetooth Speaker',
    sku: 'MRD-AUD-102',
    brand: 'Meridian Audio',
    category: 'Audio',
    price: 219,
    compareAtPrice: null,
    stock: 19,
    featured: false,
    rating: 4.6,
    numReviews: 54,
    image: '/images/products/bluetooth-speaker.jpg',
    description:
      'Room-filling stereo sound wrapped in acoustic wool fabric and walnut trim with AirPlay, Bluetooth 5.3, and 18-hour playback.',
  },
  {
    name: 'Walnut Monitor Riser Shelf',
    sku: 'MRD-WRK-202',
    brand: 'Meridian Desk',
    category: 'Workspace',
    price: 135,
    compareAtPrice: 159,
    stock: 14,
    featured: false,
    rating: 4.8,
    numReviews: 71,
    image: '/images/products/walnut-monitor-riser.jpg',
    description:
      'Solid American walnut desk shelf with powder-coated steel legs and integrated cork tray for streamlined workspace ergonomics.',
  },
  {
    name: 'Polarized Acetate Sunglasses',
    sku: 'MRD-ACC-402',
    brand: 'Meridian Atelier',
    category: 'Accessories',
    price: 128,
    compareAtPrice: null,
    stock: 22,
    featured: false,
    rating: 4.5,
    numReviews: 46,
    image: '/images/products/acetate-sunglasses.jpg',
    description:
      'Hand-finished Mazzucchelli acetate frames fitted with scratch-resistant polarized UV400 lenses and five-barrel hinges.',
  },
  {
    name: 'Full-Grain Leather Tote',
    sku: 'MRD-CRY-502',
    brand: 'Meridian Carry',
    category: 'Carry',
    price: 240,
    compareAtPrice: 280,
    stock: 11,
    featured: false,
    rating: 4.9,
    numReviews: 62,
    image: '/images/products/leather-tote.jpg',
    description:
      'Structured carryall crafted from full-grain vegetable-tanned leather with brass hardware and soft suede-lined interior.',
  },
  {
    name: 'Ambient Glass Table Lantern',
    sku: 'MRD-LGT-302',
    brand: 'Meridian Home',
    category: 'Lighting',
    price: 96,
    compareAtPrice: null,
    stock: 28,
    featured: false,
    rating: 4.6,
    numReviews: 39,
    image: '/images/products/glass-table-lantern.jpg',
    description:
      'Portable cordless lamp featuring fluted borosilicate glass diffuser and three touch-controlled warm illumination levels.',
  },
  {
    name: 'Insulated Stainless Tumbler',
    sku: 'MRD-HOM-602',
    brand: 'Meridian Home',
    category: 'Home',
    price: 42,
    compareAtPrice: null,
    stock: 60,
    featured: false,
    rating: 4.7,
    numReviews: 115,
    image: '/images/products/insulated-tumbler.jpg',
    description:
      'Double-wall vacuum insulated tumbler with ceramic-lined interior to preserve pure coffee and tea flavor for up to 12 hours.',
  },
];

const seed = async () => {
  await connectDB();

  let admin = await User.findOne({ email: 'admin@meridian.store' });
  if (!admin) {
    admin = await User.create({
      name: 'Meridian Admin',
      email: 'admin@meridian.store',
      password: 'Admin@1234',
      role: ROLES.ADMIN,
    });
    console.log('[Seed] Created admin account: admin@meridian.store / Admin@1234');
  } else {
    console.log('[Seed] Admin account already exists.');
  }

  let customer = await User.findOne({ email: 'alex@meridian.store' });
  if (!customer) {
    customer = await User.create({
      name: 'Alex Morgan',
      email: 'alex@meridian.store',
      password: 'Customer@1234',
      role: ROLES.USER,
    });
    console.log('[Seed] Created customer account: alex@meridian.store / Customer@1234');
  } else {
    console.log('[Seed] Customer account already exists.');
  }

  let inserted = 0;
  for (const item of SEED_PRODUCTS) {
    const exists = await Product.findOne({ sku: item.sku });
    if (!exists) {
      await Product.create({ ...item, createdBy: admin._id });
      inserted += 1;
    }
  }

  console.log(`[Seed] Completed. Inserted ${inserted} new products.`);
  await disconnectDB();
};

seed().catch(async (err) => {
  console.error('[Seed] Error:', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
