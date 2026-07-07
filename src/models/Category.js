import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, default: '🕉️' },
    banner: { type: String, default: '' },
    subCategories: { type: [String], default: [] },
  },
  { timestamps: true }
)

categorySchema.plugin(idPlugin)

export const Category = mongoose.model('Category', categorySchema)
