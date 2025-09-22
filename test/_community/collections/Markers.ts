import type { CollectionConfig } from 'payload'

export const Markers: CollectionConfig = {
  slug: 'markers',
  timestamps: false,
  fields: [
    {
      type: 'number',
      name: 'item',
      required: true,
    },
  ],
}
