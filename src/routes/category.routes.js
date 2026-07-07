import express from 'express'
import asyncHandler from 'express-async-handler'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const categories = await Category.find().sort({ createdAt: 1 })
    const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]))
    res.json(categories.map((c) => ({ ...c.toObject(), productCount: countMap[c.name] || 0 })))
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const category = await Category.create(req.body)
    res.status(201).json({ ...category.toObject(), productCount: 0 })
  })
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!category) {
      res.status(404)
      throw new Error('Category not found')
    }
    const productCount = await Product.countDocuments({ category: category.name })
    res.json({ ...category.toObject(), productCount })
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndDelete(req.params.id)
    if (!category) {
      res.status(404)
      throw new Error('Category not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

export default router
