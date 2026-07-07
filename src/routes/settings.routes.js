import express from 'express'
import asyncHandler from 'express-async-handler'
import { Settings } from '../models/Settings.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

const VALID_KEYS = new Set(['website', 'delivery', 'general', 'payment'])

function assertValidKey(key) {
  if (!VALID_KEYS.has(key)) {
    const err = new Error(`Unknown settings group "${key}"`)
    err.status = 400
    throw err
  }
}

// GET /api/settings/:key
router.get(
  '/:key',
  asyncHandler(async (req, res) => {
    assertValidKey(req.params.key)
    const doc = await Settings.findOne({ key: req.params.key })
    res.json(doc?.data ?? {})
  })
)

// PUT /api/settings/:key  { ...settings fields }
router.put(
  '/:key',
  asyncHandler(async (req, res) => {
    assertValidKey(req.params.key)
    const doc = await Settings.findOneAndUpdate(
      { key: req.params.key },
      { key: req.params.key, data: req.body },
      { upsert: true, new: true, runValidators: true }
    )
    res.json(doc.data)
  })
)

export default router
