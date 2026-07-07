import express from 'express'
import asyncHandler from 'express-async-handler'
import { NotificationItem } from '../models/Notification.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await NotificationItem.find().sort({ sentAt: -1 })
    res.json(items)
  })
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const item = await NotificationItem.create({ ...req.body, sentAt: new Date() })
    // In production, this is where you'd fan this out to a push notification
    // provider (FCM/OneSignal) or an email/SMS service for the target audience.
    res.status(201).json(item)
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await NotificationItem.findByIdAndDelete(req.params.id)
    if (!item) {
      res.status(404)
      throw new Error('Notification not found')
    }
    res.json({ id: req.params.id, deleted: true })
  })
)

export default router
