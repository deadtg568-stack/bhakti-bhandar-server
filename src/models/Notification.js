import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['Offer', 'Order', 'General'], default: 'General' },
    audience: { type: String, default: 'All Customers' },
    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

notificationSchema.plugin(idPlugin)

export const NotificationItem = mongoose.model('Notification', notificationSchema)
