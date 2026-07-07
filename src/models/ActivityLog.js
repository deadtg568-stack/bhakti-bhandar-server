import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const activityLogSchema = new mongoose.Schema(
  {
    actor: { type: String, required: true },
    action: { type: String, required: true },
    ip: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
)

activityLogSchema.plugin(idPlugin)

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema)
