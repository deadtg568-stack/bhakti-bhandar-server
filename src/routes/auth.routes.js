import express from 'express'
import asyncHandler from 'express-async-handler'
import { User } from '../models/User.js'
import { ActivityLog } from '../models/ActivityLog.js'
import { generateToken } from '../utils/generateToken.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
      res.status(400)
      throw new Error('Email and password are required')
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    if (!user || !(await user.matchPassword(password))) {
      res.status(401)
      throw new Error('Invalid email or password')
    }

    await ActivityLog.create({
      actor: `Admin (${user.name})`,
      action: 'Logged in',
      ip: req.ip,
    })

    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: generateToken(user._id),
    })
  })
)

// POST /api/auth/register — only usable to create the very first admin account.
// Once at least one user exists, this route refuses further use so randoms can't self-register as admin.
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const existingCount = await User.countDocuments()
    if (existingCount > 0) {
      res.status(403)
      throw new Error('Registration is closed. Ask an existing admin to create your account, or use the seed script.')
    }

    const { name, email, password } = req.body
    if (!name || !email || !password) {
      res.status(400)
      throw new Error('Name, email and password are required')
    }

    const user = await User.create({ name, email, password, role: 'admin' })
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: generateToken(user._id),
    })
  })
)

// GET /api/auth/me
router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user })
  })
)

// PUT /api/auth/change-password
router.put(
  '/change-password',
  protect,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body
    const user = await User.findById(req.user._id)
    if (!user || !(await user.matchPassword(currentPassword))) {
      res.status(401)
      throw new Error('Current password is incorrect')
    }
    if (!newPassword || newPassword.length < 6) {
      res.status(400)
      throw new Error('New password must be at least 6 characters')
    }
    user.password = newPassword
    await user.save()
    await ActivityLog.create({ actor: `Admin (${user.name})`, action: 'Changed password', ip: req.ip })
    res.json({ message: 'Password updated' })
  })
)

export default router
