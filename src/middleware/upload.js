import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadDir = path.join(__dirname, '..', 'uploads')

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const base = path.basename(file.originalname, ext).replace(/[^a-z0-9]/gi, '-').slice(0, 40)
    cb(null, `${Date.now()}-${base}${ext}`)
  },
})

const allowedTypes = /jpeg|jpg|png|webp|gif|mp4|webm|mov/

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase().replace('.', '')
  if (allowedTypes.test(ext)) {
    cb(null, true)
  } else {
    cb(new Error('Unsupported file type. Allowed: images (jpg, png, webp, gif) and video (mp4, webm, mov).'))
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
})
