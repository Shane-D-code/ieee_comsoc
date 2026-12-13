/**
 * Sponsors data — preserved from the original website.
 * Only Sujay's Dental Care has a logo asset in the source archive.
 */

export type Sponsor = {
  name: string
  category: string
  image: string | null
  monogram: string
}

export const sponsors: Sponsor[] = [
  {
    name: "Sujay's Dental Care",
    category: 'Dental Care',
    image: 'sujay.jpg',
    monogram: 'SD',
  },
  {
    name: 'Ali caters',
    category: 'Catering',
    image: null,
    monogram: 'AC',
  },
  {
    name: 'Kunafa King',
    category: 'Food',
    image: null,
    monogram: 'KK',
  },
]
