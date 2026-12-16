import { createClient } from '@sanity/client'

const client = createClient({
  projectId: 'ct7ldo6w',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2026-03-01',
})

export default async function () {
  return client.fetch(`
    *[_type == "contactPage"][0] {
      title,
      intro,
      contacts[] {
        role,
        name,
        subtitle,
        email,
        phone,
        website
      }
    }
  `)
}
