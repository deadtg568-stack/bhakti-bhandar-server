// Seeds the database with an admin login and realistic sample data so the
// admin panel isn't empty on first run. Safe to re-run: pass --destroy to wipe first.
//
// Usage:
//   npm run seed            (adds admin user + sample data if collections are empty)
//   npm run seed:destroy    (wipes all collections, then seeds fresh)

import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'

import { User } from '../models/User.js'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { Customer } from '../models/Customer.js'
import { Order } from '../models/Order.js'
import { Banner } from '../models/Banner.js'
import { Coupon } from '../models/Coupon.js'
import { Review } from '../models/Review.js'
import { NotificationItem } from '../models/Notification.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { Settings } from '../models/Settings.js'

function seedRandom(seed) {
  let value = seed
  return () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@bhaktibhandar.com'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!'

async function run() {
  await connectDB()
  const destroy = process.argv.includes('--destroy')

  if (destroy) {
    console.log('Wiping all collections…')
    await Promise.all(
      [User, Category, Product, Customer, Order, Banner, Coupon, Review, NotificationItem, ActivityLog, Settings].map(
        (m) => m.deleteMany({})
      )
    )
  }

  // --- Admin user ---
  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL })
  if (!existingAdmin) {
    await User.create({ name: 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' })
    console.log(`Created admin user: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}  (change this password after first login!)`)
  } else {
    console.log(`Admin user already exists: ${ADMIN_EMAIL}`)
  }

  const productCount = await Product.countDocuments()
  if (productCount > 0 && !destroy) {
    console.log('Sample data already present — skipping. Use `npm run seed:destroy` to reset.')
    await mongoose.disconnect()
    return
  }

  // --- Categories ---
  const categoryDefs = [
    { name: 'Puja Thalis', icon: '🪔', banner: '', subCategories: ['Silver Thali', 'Brass Thali', 'Wedding Thali'] },
    { name: 'Hawan Samagri', icon: '🔥', banner: '', subCategories: ['Havan Kund', 'Samidha', 'Ghee & Oils'] },
    { name: 'Idols & Murtis', icon: '🕉️', banner: '', subCategories: ['Marble', 'Brass', 'Panchdhatu'] },
    { name: 'Incense & Dhoop', icon: '🪵', banner: '', subCategories: ['Agarbatti', 'Dhoop Sticks', 'Cones'] },
    { name: 'Books & Scriptures', icon: '📖', banner: '', subCategories: ['Chalisa', 'Gita', 'Ramayan'] },
    { name: 'Rudraksha & Malas', icon: '📿', banner: '', subCategories: ['5 Mukhi', 'Rudraksha Mala', 'Tulsi Mala'] },
  ]
  const categories = await Category.insertMany(categoryDefs)
  console.log(`Seeded ${categories.length} categories`)

  // --- Products ---
  const names = [
    'Silver Plated Puja Thali Set', 'Panchmukhi Hawan Kund (10 inch)', 'Brass Ganesh Murti',
    'Pure Cow Ghee Diya Set (24pc)', 'Sandalwood Agarbatti Pack', 'Rudraksha Mala (5 Mukhi, 108 beads)',
    'Shrimad Bhagavad Gita (Hindi)', 'Kumkum & Haldi Combo', 'Marble Laxmi-Ganesh Idol',
    'Camphor Cubes (100g)', 'Copper Kalash with Lid', 'Tulsi Mala 108 Beads',
    'Havan Samagri Kit (1kg)', 'Panchdhatu Hanuman Murti', 'Dhoop Cone Box (Sandalwood)',
    'Silver Coin - Lakshmi Ganesh (10g)', 'Cotton Wicks (Batti) Pack', 'Brass Bell (Ghanti) Medium',
    'Navgraha Samidha Set', 'Red Chunri with Border', 'Ashtagandha Powder 50g',
    'Sri Yantra Copper Plate', 'Panchamrit Bowl Set', 'Wooden Chowki (Bajot) 12 inch',
  ]
  const brands = ['Divine Crafts', 'ShubhLabh', 'Ved Poojan', 'Nityanand', 'Sanatan Store']
  const rand = seedRandom(42)

  const productDocs = Array.from({ length: 48 }).map((_, i) => {
    const mrp = Math.round(150 + rand() * 2500)
    const discountPct = Math.round(rand() * 35)
    const price = Math.round(mrp * (1 - discountPct / 100))
    const stock = Math.round(rand() * 120)
    const cat = categories[i % categories.length]
    const status = stock === 0 ? 'out_of_stock' : rand() > 0.85 ? 'draft' : 'active'
    return {
      name: names[i % names.length] + (i >= names.length ? ` — Style ${Math.floor(i / names.length) + 1}` : ''),
      sku: `BB-${(1000 + i).toString()}`,
      barcode: `8901234${(56000 + i).toString()}`,
      category: cat.name,
      subCategory: cat.subCategories[i % cat.subCategories.length],
      brand: brands[i % brands.length],
      images: [],
      mrp,
      price,
      discountPct,
      gstPct: [0, 5, 12, 18][i % 4],
      stock,
      status,
      variants:
        i % 5 === 0
          ? [
              { name: 'Small', sku: `BB-${1000 + i}-S`, stock: Math.round(rand() * 40), mrp, price },
              { name: 'Large', sku: `BB-${1000 + i}-L`, stock: Math.round(rand() * 40), mrp: mrp + 200, price: price + 180 },
            ]
          : [],
      createdAt: new Date(2026, (i % 6) + 1, (i % 27) + 1),
    }
  })
  const products = await Product.insertMany(productDocs)
  console.log(`Seeded ${products.length} products`)

  // --- Customers ---
  const firstNames = ['Aarav', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Sneha', 'Karan', 'Meera', 'Aditya', 'Divya', 'Rajesh', 'Pooja']
  const lastNames = ['Sharma', 'Verma', 'Iyer', 'Gupta', 'Nair', 'Reddy', 'Joshi', 'Mehta', 'Rao', 'Kapoor']
  const cities = ['Indore, MP', 'Ujjain, MP', 'Bhopal, MP', 'Jaipur, RJ', 'Varanasi, UP', 'Mathura, UP', 'Pune, MH', 'Ahmedabad, GJ']
  const custRand = seedRandom(7)

  const customerDocs = Array.from({ length: 30 }).map((_, i) => {
    const name = `${firstNames[i % firstNames.length]} ${lastNames[(i * 3) % lastNames.length]}`
    return {
      name,
      email: `${name.toLowerCase().replace(' ', '.')}${i}@example.com`,
      phone: `9${Math.floor(100000000 + custRand() * 899999999)}`,
      address: `${Math.round(custRand() * 200) + 1}, ${cities[i % cities.length]}`,
      totalOrders: 0,
      totalSpent: 0,
      blocked: custRand() > 0.92,
      joinedAt: new Date(2025, i % 12, (i % 27) + 1),
    }
  })
  const customers = await Customer.insertMany(customerDocs)
  console.log(`Seeded ${customers.length} customers`)

  // --- Orders ---
  const orderStatuses = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered']
  const paymentStatuses = ['Pending Verification', 'Verified', 'Verified', 'Rejected']
  const orderRand = seedRandom(99)

  const orderDocs = Array.from({ length: 40 }).map((_, i) => {
    const customer = customers[i % customers.length]
    const itemCount = 1 + Math.floor(orderRand() * 3)
    const items = Array.from({ length: itemCount }).map((__, j) => {
      const p = products[(i + j * 5) % products.length]
      const qty = 1 + Math.floor(orderRand() * 3)
      return { product: p._id, name: p.name, qty, price: p.price, image: '' }
    })
    const total = items.reduce((s, it) => s + it.qty * it.price, 0)
    const isCancelled = orderRand() > 0.9
    const isReturn = !isCancelled && orderRand() > 0.93
    const status = isCancelled ? 'Cancelled' : isReturn ? 'Return Requested' : orderStatuses[i % orderStatuses.length]
    return {
      orderNo: `BB${(20260000 + i * 7).toString()}`,
      customer: customer._id,
      customerName: customer.name,
      items,
      total,
      status,
      paymentStatus: paymentStatuses[i % paymentStatuses.length],
      paymentMethod: 'UPI',
      utrNumber: orderRand() > 0.2 ? `UTR${Math.floor(100000000000 + orderRand() * 899999999999)}` : '',
      screenshotUrl: '',
      address: customer.address,
      phone: customer.phone,
      placedAt: new Date(2026, 5, (i % 28) + 1, (i % 12) + 8, (i * 7) % 60),
    }
  })
  const orders = await Order.insertMany(orderDocs)
  console.log(`Seeded ${orders.length} orders`)

  // Recompute customer totals from the orders we just created
  for (const customer of customers) {
    const custOrders = orders.filter((o) => String(o.customer) === String(customer._id))
    customer.totalOrders = custOrders.length
    customer.totalSpent = custOrders.reduce((s, o) => s + o.total, 0)
    await customer.save()
  }

  // --- Banners ---
  await Banner.insertMany([
    { type: 'Homepage Slider', title: 'Shravan Maas Special — Up to 30% Off', image: '', active: true, link: '/hawan-samagri' },
    { type: 'Homepage Slider', title: 'New Arrivals: Panchdhatu Idols', image: '', active: true, link: '/products' },
    { type: 'Offer Banner', title: 'Free Delivery Above ₹999', image: '', active: true },
    { type: 'Festival Banner', title: 'Ganesh Chaturthi Collection', image: '', active: false, link: '/festivals' },
    { type: 'Popup Banner', title: 'First Order? Get ₹100 Off', image: '', active: true },
  ])
  console.log('Seeded banners')

  // --- Coupons ---
  await Coupon.insertMany([
    { code: 'SHRAVAN30', type: 'percentage', value: 30, expiryDate: new Date('2026-08-15'), usageLimit: 500, usedCount: 214, active: true },
    { code: 'FLAT100', type: 'flat', value: 100, expiryDate: new Date('2026-07-31'), usageLimit: 1000, usedCount: 812, active: true },
    { code: 'WELCOME50', type: 'flat', value: 50, expiryDate: new Date('2026-12-31'), usageLimit: 2000, usedCount: 356, active: true },
    { code: 'DIWALI25', type: 'percentage', value: 25, expiryDate: new Date('2025-11-05'), usageLimit: 800, usedCount: 800, active: false },
  ])
  console.log('Seeded coupons')

  // --- Reviews ---
  const reviewRand = seedRandom(21)
  const comments = [
    'Very good quality, exactly as shown. Delivery was on time and packaging was excellent.',
    'Product achha hai, lekin box thoda damaged aaya tha. Overall satisfied.',
    'Perfect for our puja needs. Will order again for the next festival.',
  ]
  const reviewDocs = Array.from({ length: 14 }).map((_, i) => {
    const p = products[i % products.length]
    const c = customers[(i * 2) % customers.length]
    const statuses = ['pending', 'approved', 'approved', 'rejected']
    return {
      product: p._id,
      productName: p.name,
      customer: c._id,
      customerName: c.name,
      rating: 3 + Math.floor(reviewRand() * 3),
      comment: comments[i % 3],
      status: statuses[i % statuses.length],
      reply: i % 4 === 1 ? 'Thank you for your kind words! 🙏' : '',
      createdAt: new Date(2026, 5, (i % 28) + 1),
    }
  })
  await Review.insertMany(reviewDocs)
  console.log('Seeded reviews')

  // --- Notifications ---
  await NotificationItem.insertMany([
    { title: 'Shravan Special Offer', message: 'Get up to 30% off on all Hawan Samagri this Shravan Maas.', type: 'Offer', sentAt: new Date('2026-06-28T10:00:00Z'), audience: 'All Customers' },
    { title: 'Order Shipped', message: 'Your order BB20260056 has been shipped.', type: 'Order', sentAt: new Date('2026-06-30T14:22:00Z'), audience: 'Order Subscribers' },
    { title: 'App Update', message: 'New Rudraksha collection now live — check it out!', type: 'General', sentAt: new Date('2026-07-01T09:05:00Z'), audience: 'All Customers' },
  ])
  console.log('Seeded notifications')

  // --- Activity logs ---
  const actions = ['Logged in', 'Updated product stock', 'Changed order status', 'Verified payment', 'Added new coupon', 'Blocked customer']
  await ActivityLog.insertMany(
    Array.from({ length: 12 }).map((_, i) => ({
      actor: i % 3 === 0 ? 'Admin (Ramesh)' : 'Admin (Priya)',
      action: actions[i % 6],
      timestamp: new Date(2026, 6, 2 - Math.floor(i / 2), 9 + i),
      ip: `103.21.${i}.${(i * 13) % 255}`,
    }))
  )
  console.log('Seeded activity logs')

  // --- Settings defaults ---
  await Settings.insertMany([
    {
      key: 'website',
      data: {
        name: 'Bhakti Bhandar',
        tagline: 'Your trusted store for puja essentials',
        contactEmail: 'support@bhaktibhandar.com',
        contactPhone: '+91 98765 43210',
        address: 'Indore, Madhya Pradesh, India',
        facebook: 'https://facebook.com/bhaktibhandar',
        instagram: 'https://instagram.com/bhaktibhandar',
        whatsapp: 'https://wa.me/919876543210',
        aboutUs: 'Bhakti Bhandar has been serving devotees with authentic puja samagri, idols and spiritual essentials since generations.',
        privacyPolicy: '',
        terms: '',
        logo: '',
        favicon: '',
      },
    },
    { key: 'delivery', data: { freeLimit: 999, deliveryCharge: 49, codCharge: 25 } },
    {
      key: 'general',
      data: {
        gstNumber: '23AAAAA0000A1Z5',
        defaultGst: 5,
        deliveryTime: '3–5 business days',
        businessOpen: '09:00',
        businessClose: '20:00',
        metaTitle: 'Bhakti Bhandar — Puja Samagri, Idols & Spiritual Essentials',
        metaDescription: 'Shop authentic puja thalis, hawan samagri, idols, incense and more — delivered across India.',
      },
    },
    { key: 'payment', data: { upiId: 'bhaktibhandar@upi', qrImage: '' } },
  ])
  console.log('Seeded settings')

  console.log('\nDone! Log in with:')
  console.log(`  Email:    ${ADMIN_EMAIL}`)
  console.log(`  Password: ${ADMIN_PASSWORD}`)

  await mongoose.disconnect()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
