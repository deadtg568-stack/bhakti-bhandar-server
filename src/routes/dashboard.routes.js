import express from 'express'
import asyncHandler from 'express-async-handler'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    const endOfToday = new Date()
    endOfToday.setHours(23, 59, 59, 999)

    const [
      totalSalesAgg,
      todaysOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      outOfStock,
    ] = await Promise.all([
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.countDocuments({ placedAt: { $gte: startOfToday, $lte: endOfToday } }),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ status: 'Delivered' }),
      Product.countDocuments(),
      Product.countDocuments({ status: 'out_of_stock' }),
    ])

    res.json({
      totalSales: totalSalesAgg[0]?.total || 0,
      todaysOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      outOfStock,
    })
  })
)

// GET /api/dashboard/revenue — monthly revenue for the last 6 months
router.get(
  '/revenue',
  asyncHandler(async (req, res) => {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
    sixMonthsAgo.setDate(1)
    sixMonthsAgo.setHours(0, 0, 0, 0)

    const rows = await Order.aggregate([
      { $match: { placedAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$placedAt' }, month: { $month: '$placedAt' } },
          revenue: { $sum: '$total' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ])

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const series = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setDate(1)
      d.setMonth(d.getMonth() - i)
      const match = rows.find((r) => r._id.year === d.getFullYear() && r._id.month === d.getMonth() + 1)
      series.push({ month: monthNames[d.getMonth()], revenue: match?.revenue || 0 })
    }
    res.json(series)
  })
)

router.get(
  '/recent-orders',
  asyncHandler(async (req, res) => {
    const orders = await Order.find().sort({ placedAt: -1 }).limit(6)
    res.json(orders)
  })
)

router.get(
  '/top-products',
  asyncHandler(async (req, res) => {
    const rows = await Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.name', unitsSold: { $sum: '$items.qty' }, price: { $last: '$items.price' } } },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ])
    res.json(rows.map((r) => ({ name: r._id, unitsSold: r.unitsSold, price: r.price })))
  })
)

export default router
