import express from 'express'
import asyncHandler from 'express-async-handler'
import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

// GET /api/products?search=&category=&status=&page=&pageSize=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search = '', category = 'all', status = 'all', page = 1, pageSize = 10 } = req.query
    const filter = {}
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ]
    }
    if (category !== 'all') filter.category = category
    if (status !== 'all') filter.status = status

    const pageNum = Math.max(1, parseInt(page))
    const size = Math.max(1, parseInt(pageSize))

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * size)
        .limit(size),
      Product.countDocuments(filter),
    ])

    res.json({ items, total, page: pageNum, pageSize: size, totalPages: Math.max(1, Math.ceil(total / size)) })
  })
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id)
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    res.json(product)
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const product = await Product.create(req.body)
    // Keep category sub-category list in sync if a brand-new sub-category was typed.
    if (product.category && product.subCategory) {
      await Category.updateOne(
        { name: product.category },
        { $addToSet: { subCategories: product.subCategory } }
      )
    }
    res.status(201).json(product)
  })
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    res.json(product)
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

// POST /api/products/bulk-delete  { ids: [] }
router.post(
  '/bulk-delete',
  asyncHandler(async (req, res) => {
    const { ids = [] } = req.body
    await Product.deleteMany({ _id: { $in: ids } })
    res.json({ deleted: ids.length })
  })
)

export default router
