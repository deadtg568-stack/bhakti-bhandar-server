import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    blocked: { type: Boolean, default: false },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

customerSchema.plugin(idPlugin)

export const Customer = mongoose.model('Customer', customerSchema)
