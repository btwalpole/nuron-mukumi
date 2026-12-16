import { createClient } from '@sanity/client'

const client = createClient({
  projectId: 'ct7ldo6w',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2026-03-01',
})

export default async function () {
  return client.fetch(`
    *[_type == "mediaPage"][0] {
      title,
      intro,
      videos[] {
        title,
        subtitle,
        url,
        thumbnail
      },
      moreVideosUrl,
      pressPhotosIntro,
      "photos": photos[defined(asset)] {
        alt,
        credit,
        hotspot,
        crop,
        "asset": asset-> {
          _id,
          url,
          size,
          extension,
          originalFilename,
          metadata { dimensions }
        }
      }
    }
  `)
}
