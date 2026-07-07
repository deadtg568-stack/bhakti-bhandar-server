import express from 'express'
import asyncHandler from 'express-async-handler'
import { Review } from '../models/Review.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status = 'all' } = req.query
    const filter = status !== 'all' ? { status } : {}
    const reviews = await Review.find(filter).sort({ createdAt: -1 })
    res.json(reviews)
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const review = await Review.create(req.body)
    res.status(201).json(review)
  })
)

router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = req.body
    const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true })
    if (!review) {
      res.status(404)
      throw new Error('Review not found')
    }
    res.json(review)
  })
)

router.patch(
  '/:id/reply',
  asyncHandler(async (req, res) => {
    const { reply } = req.body
    const review = await Review.findByIdAndUpdate(req.params.id, { reply }, { new: true, runValidators: true })
    if (!review) {
      res.status(404)
      throw new Error('Review not found')
    }
    res.json(review)
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndDelete(req.params.id)
    if (!review) {
      res.status(404)
      throw new Error('Review not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

export default router
