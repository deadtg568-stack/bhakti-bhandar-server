import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

// Single-document collections, keyed by `key` so there's always exactly one row per settings group.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // 'website' | 'delivery' | 'general' | 'payment'
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
)

settingsSchema.plugin(idPlugin)

export const Settings = mongoose.model('Settings', settingsSchema)
