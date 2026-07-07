import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['flat', 'percentage'], required: true },
    value: { type: Number, required: true },
    expiryDate: { type: Date, required: true },
    usageLimit: { type: Number, default: 100 },
    usedCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

couponSchema.plugin(idPlugin)

export const Coupon = mongoose.model('Coupon', couponSchema)
