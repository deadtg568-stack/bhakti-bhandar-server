// Applied to every schema so API responses always look like { id, ...fields }
// instead of Mongo's { _id, __v }. Keeps the frontend decoupled from Mongo internals.
export function idPlugin(schema) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = ret._id.toString()
      delete ret._id
      return ret
    },
  })
}
