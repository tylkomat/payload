import type { CollectionConfig } from 'payload'

export const Points: CollectionConfig = {
  slug: 'points',
  fields: [
    {
      name: 'point',
      type: 'point',
    },
  ],
}
