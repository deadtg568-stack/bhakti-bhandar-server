import express from 'express'
import asyncHandler from 'express-async-handler'
import { Order } from '../models/Order.js'
import { Customer } from '../models/Customer.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

// GET /api/orders?search=&status=&page=&pageSize=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search = '', status = 'all', page = 1, pageSize = 10 } = req.query
    const filter = {}
    if (search) {
      filter.$or = [
        { orderNo: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
      ]
    }
    if (status !== 'all') filter.status = status

    const pageNum = Math.max(1, parseInt(page))
    const size = Math.max(1, parseInt(pageSize))

    const [items, total] = await Promise.all([
      Order.find(filter)
        .sort({ placedAt: -1 })
        .skip((pageNum - 1) * size)
        .limit(size),
      Order.countDocuments(filter),
    ])

    res.json({ items, total, page: pageNum, pageSize: size, totalPages: Math.max(1, Math.ceil(total / size)) })
  })
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }
    res.json(order)
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const count = await Order.countDocuments()
    const orderNo = req.body.orderNo || `BB${(20260000 + count * 7 + Math.floor(Math.random() * 6)).toString()}`
    const order = await Order.create({ ...req.body, orderNo })

    if (order.customer) {
      await Customer.findByIdAndUpdate(order.customer, {
        $inc: { totalOrders: 1, totalSpent: order.total },
      })
    }

    res.status(201).json(order)
  })
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }
    res.json(order)
  })
)

// PATCH /api/orders/:id/status  { status }
router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = req.body
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true })
    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }
    await ActivityLog.create({
      actor: `Admin (${req.user.name})`,
      action: `Changed order ${order.orderNo} status to "${status}"`,
      ip: req.ip,
    })
    res.json(order)
  })
)

// PATCH /api/orders/:id/payment  { paymentStatus }
router.patch(
  '/:id/payment',
  asyncHandler(async (req, res) => {
    const { paymentStatus } = req.body
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus, ...(paymentStatus === 'Verified' ? { status: 'Confirmed' } : {}) },
      { new: true, runValidators: true }
    )
    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }
    await ActivityLog.create({
      actor: `Admin (${req.user.name})`,
      action: `${paymentStatus === 'Verified' ? 'Verified' : 'Rejected'} payment for ${order.orderNo}`,
      ip: req.ip,
    })
    res.json(order)
  })
)

export default router
