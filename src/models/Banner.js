import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const bannerSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Homepage Slider', 'Offer Banner', 'Festival Banner', 'Popup Banner'],
      required: true,
    },
    title: { type: String, required: true },
    image: { type: String, default: '' },
    active: { type: Boolean, default: true },
    link: { type: String, default: '' },
  },
  { timestamps: true }
)

bannerSchema.plugin(idPlugin)

export const Banner = mongoose.model('Banner', bannerSchema)
