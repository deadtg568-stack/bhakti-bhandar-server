import mongoose from 'mongoose'
import { idPlugin } from '../utils/idPlugin.js'

const variantSchema = new mongoose.Schema(
  {
    id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    stock: { type: Number, default: 0 },
    mrp: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
  },
  { _id: false }
)

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    barcode: { type: String, trim: true, default: '' },
    category: { type: String, required: true },
    subCategory: { type: String, default: '' },
    brand: { type: String, default: '' },
    images: { type: [String], default: [] },
    video: { type: String, default: '' },
    mrp: { type: Number, required: true, default: 0 },
    price: { type: Number, required: true, default: 0 },
    discountPct: { type: Number, default: 0 },
    gstPct: { type: Number, default: 5 },
    stock: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'draft', 'out_of_stock'], default: 'active' },
    variants: { type: [variantSchema], default: [] },
    description: { type: String, default: '' },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
)

productSchema.index({ name: 'text', sku: 'text' })

productSchema.plugin(idPlugin)

export const Product = mongoose.model('Product', productSchema)
