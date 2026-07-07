import express from 'express'
import asyncHandler from 'express-async-handler'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { Customer } from '../models/Customer.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/sales',
  asyncHandler(async (req, res) => {
    const orders = await Order.find().sort({ placedAt: -1 }).limit(50)
    const totalAgg = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }])
    res.json({ orders, totalRevenue: totalAgg[0]?.total || 0 })
  })
)

router.get(
  '/product',
  asyncHandler(async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 }).limit(50)
    res.json({ products })
  })
)

router.get(
  '/customer',
  asyncHandler(async (req, res) => {
    const customers = await Customer.find().sort({ totalSpent: -1 }).limit(50)
    res.json({ customers })
  })
)

router.get(
  '/gst',
  asyncHandler(async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 }).limit(50)
    const totalGST = products.reduce((s, p) => s + (p.price * p.gstPct) / 100, 0)
    res.json({ products, totalGST })
  })
)

export default router
