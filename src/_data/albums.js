import { createClient } from '@sanity/client'

const client = createClient({
  projectId: 'ct7ldo6w',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2026-03-01',
})

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export default async function () {
  const albums = await client.fetch(`
    *[_type == "album"] | order(date asc) {
      _id,
      title,
      subtitle,
      date,
      label,
      description,
      link,
      quote {
        text,
        link {
          text,
          url
        }
      },
      artwork,
      awardNominations[] {
        _key,
        text,
        url
      }
    }
  `)

  // Albums move from Upcoming to Released at the first build on or after
  // their release date.
  const today = new Date().toISOString().slice(0, 10)

  const withDates = albums.map((album) => ({
    ...album,
    year: album.date.slice(0, 4),
    releaseDate: formatDate.format(new Date(`${album.date}T00:00:00Z`)),
  }))

  return {
    // Soonest first
    upcoming: withDates.filter((album) => album.date > today),
    // Newest first
    released: withDates.filter((album) => album.date <= today).reverse(),
  }
}
