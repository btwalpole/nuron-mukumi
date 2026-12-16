import { createClient } from '@sanity/client'

const client = createClient({
  projectId: 'ct7ldo6w',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2026-03-01',
})

export default async function () {
  const response = await client.fetch(`
    *[_type == "homePage"][0] {
      _id,
      featuredConcert-> {
        title,
        quote,
        youtubeId,
        description,
      },
      featuredAlbum-> {
        title,
        quote,
        description,
        artwork,
        link,
        supportingInfo
      },
      featuredQuote {
        text,
        link
      },
      footerLinks[] {
        text,
        url
      }
    }
  `)

  return response
}