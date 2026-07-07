import express from 'express'
import asyncHandler from 'express-async-handler'
import { Coupon } from '../models/Coupon.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const coupons = await Coupon.find().sort({ createdAt: -1 })
    res.json(coupons)
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.create(req.body)
    res.status(201).json(coupon)
  })
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!coupon) {
      res.status(404)
      throw new Error('Coupon not found')
    }
    res.json(coupon)
  })
)

// POST /api/coupons/validate  { code, orderTotal }  — used by the storefront checkout to apply a coupon
router.post(
  '/validate',
  asyncHandler(async (req, res) => {
    const { code, orderTotal = 0 } = req.body
    const coupon = await Coupon.findOne({ code: (code || '').toUpperCase().trim() })
    if (!coupon) {
      res.status(404)
      throw new Error('Coupon not found')
    }
    if (!coupon.active) {
      res.status(400)
      throw new Error('This coupon is disabled')
    }
    if (new Date(coupon.expiryDate) < new Date()) {
      res.status(400)
      throw new Error('This coupon has expired')
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      res.status(400)
      throw new Error('This coupon has reached its usage limit')
    }
    const discount = coupon.type === 'flat' ? coupon.value : Math.round((orderTotal * coupon.value) / 100)
    res.json({ coupon, discount })
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findByIdAndDelete(req.params.id)
    if (!coupon) {
      res.status(404)
      throw new Error('Coupon not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

export default router
