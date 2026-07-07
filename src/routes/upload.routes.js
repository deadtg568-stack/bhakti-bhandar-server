import express from 'express'
import asyncHandler from 'express-async-handler'
import { upload } from '../middleware/upload.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

// POST /api/upload  (multipart/form-data, field name: "file")
// Returns { url } pointing at the uploaded file, served statically from /uploads/*
router.post(
  '/',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400)
      throw new Error('No file uploaded')
    }
    const base = process.env.SERVER_PUBLIC_URL || `${req.protocol}://${req.get('host')}`
    res.status(201).json({ url: `${base}/uploads/${req.file.filename}` })
  })
)

// POST /api/upload/multiple  (field name: "files")
router.post(
  '/multiple',
  upload.array('files', 10),
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      res.status(400)
      throw new Error('No files uploaded')
    }
    const base = process.env.SERVER_PUBLIC_URL || `${req.protocol}://${req.get('host')}`
    res.status(201).json({ urls: req.files.map((f) => `${base}/uploads/${f.filename}`) })
  })
)

export default router
