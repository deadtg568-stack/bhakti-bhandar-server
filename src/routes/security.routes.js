import express from 'express'
import asyncHandler from 'express-async-handler'
import { ActivityLog } from '../models/ActivityLog.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

router.get(
  '/logs',
  asyncHandler(async (req, res) => {
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(200)
    res.json(logs)
  })
)

// POST /api/security/backup — placeholder trigger. Wire this up to `mongodump`
// (run as a scheduled job on your host) or your Atlas backup API in production.
router.post(
  '/backup',
  asyncHandler(async (req, res) => {
    await ActivityLog.create({
      actor: `Admin (${req.user.name})`,
      action: 'Triggered manual backup',
      ip: req.ip,
    })
    res.json({ message: 'Backup started', triggeredAt: new Date().toISOString() })
  })
)

export default router
