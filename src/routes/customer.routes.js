import express from 'express'
import asyncHandler from 'express-async-handler'
import { Customer } from '../models/Customer.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search = '', page = 1, pageSize = 10 } = req.query
    const filter = {}
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ]
    }
    const pageNum = Math.max(1, parseInt(page))
    const size = Math.max(1, parseInt(pageSize))

    const [items, total] = await Promise.all([
      Customer.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * size)
        .limit(size),
      Customer.countDocuments(filter),
    ])

    res.json({ items, total, page: pageNum, pageSize: size, totalPages: Math.max(1, Math.ceil(total / size)) })
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const customer = await Customer.create(req.body)
    res.status(201).json(customer)
  })
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!customer) {
      res.status(404)
      throw new Error('Customer not found')
    }
    res.json(customer)
  })
)

// PATCH /api/customers/:id/block  { blocked: boolean }
router.patch(
  '/:id/block',
  asyncHandler(async (req, res) => {
    const { blocked } = req.body
    const customer = await Customer.findByIdAndUpdate(req.params.id, { blocked }, { new: true })
    if (!customer) {
      res.status(404)
      throw new Error('Customer not found')
    }
    await ActivityLog.create({
      actor: `Admin (${req.user.name})`,
      action: `${blocked ? 'Blocked' : 'Unblocked'} customer ${customer.name}`,
      ip: req.ip,
    })
    res.json(customer)
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const customer = await Customer.findByIdAndDelete(req.params.id)
    if (!customer) {
      res.status(404)
      throw new Error('Customer not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

export default router
