import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fileURLToPath } from 'node:url'
import path from 'path'

import { buildConfigWithDefaults } from '../buildConfigWithDefaults.js'
import { devUser } from '../credentials.js'
import { Markers } from './collections/Markers.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfigWithDefaults({
  // ...extend config here
  collections: [Markers],
  admin: {
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  editor: lexicalEditor({}),
  onInit: async (payload) => {
    await payload.create({
      collection: 'users',
      data: {
        email: devUser.email,
        password: devUser.password,
      },
    })

    const transactionID = await payload.db.beginTransaction()
    Array.from({ length: 229 }).forEach(async (_, i) => {
      await payload.create({
        collection: 'markers',
        data: {
          item: i + 1,
        },
        req: transactionID
          ? {
              transactionID,
            }
          : undefined,
      })
    })
    if (transactionID) {
      await payload.db.commitTransaction(transactionID)
    }
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
