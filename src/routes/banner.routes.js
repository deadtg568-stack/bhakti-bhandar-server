import express from 'express'
import asyncHandler from 'express-async-handler'
import { Banner } from '../models/Banner.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const banners = await Banner.find().sort({ createdAt: -1 })
    res.json(banners)
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const banner = await Banner.create(req.body)
    res.status(201).json(banner)
  })
)

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!banner) {
      res.status(404)
      throw new Error('Banner not found')
    }
    res.json(banner)
  })
)

router.patch(
  '/:id/toggle',
  asyncHandler(async (req, res) => {
    const banner = await Banner.findById(req.params.id)
    if (!banner) {
      res.status(404)
      throw new Error('Banner not found')
    }
    banner.active = !banner.active
    await banner.save()
    res.json(banner)
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const banner = await Banner.findByIdAndDelete(req.params.id)
    if (!banner) {
      res.status(404)
      throw new Error('Banner not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

export default router
