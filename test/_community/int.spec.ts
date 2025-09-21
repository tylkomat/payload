import type { Payload } from 'payload'

import path from 'path'
import { fileURLToPath } from 'url'

import type { NextRESTClient } from '../helpers/NextRESTClient.js'

import { devUser } from '../credentials.js'
import { initPayloadInt } from '../helpers/initPayloadInt.js'

let payload: Payload
let token: string
let restClient: NextRESTClient

const { email, password } = devUser
const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

async function loadMarkers(payload: Payload, limit = 0, page = 1) {
  const docs = await payload.find({
    collection: 'markers',
    select: {},
    limit,
    page,
  })

  return docs?.docs.map((doc) => doc.id) || []
}

describe('_Community Tests', () => {
  // --__--__--__--__--__--__--__--__--__
  // Boilerplate test setup/teardown
  // --__--__--__--__--__--__--__--__--__
  beforeAll(async () => {
    const initialized = await initPayloadInt(dirname)
    ;({ payload, restClient } = initialized)

    const data = await restClient
      .POST('/users/login', {
        body: JSON.stringify({
          email,
          password,
        }),
      })
      .then((res) => res.json())

    token = data.token
  })

  afterAll(async () => {
    await payload.destroy()
  })

  // --__--__--__--__--__--__--__--__--__
  // You can run tests against the local API or the REST API
  // use the tests below as a guide
  // --__--__--__--__--__--__--__--__--__

  it('items with pagination and without should be the same', async () => {
    const base = await loadMarkers(payload)
    const EXPECTED_ITEM_COUNT = 229
    expect(base).toHaveLength(EXPECTED_ITEM_COUNT)
    const uniqueBase = [...new Set(base)]
    expect(uniqueBase).toHaveLength(EXPECTED_ITEM_COUNT)

    const limit100 = await Promise.all([
      loadMarkers(payload, 100, 1),
      loadMarkers(payload, 100, 2),
      loadMarkers(payload, 100, 3),
    ]).then((batches) => {
      console.log(
        'duplicates between page 1 and 2:',
        batches[0].filter((item) => batches[1].includes(item)).length,
      )
      console.log(
        'duplicates between page 1 and 3:',
        batches[0].filter((item) => batches[2].includes(item)).length,
      )
      console.log(
        'duplicates between page 2 and 3:',
        batches[1].filter((item) => batches[2].includes(item)).length,
      )

      return batches.flat()
    })

    expect(limit100).toHaveLength(EXPECTED_ITEM_COUNT)
    expect(base.sort()).toEqual(limit100.sort())

    const unique100 = [...new Set(limit100)]
    expect(unique100).toHaveLength(EXPECTED_ITEM_COUNT)
  })
})
