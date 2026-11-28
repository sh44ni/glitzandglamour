export const SALON_PROVIDER = {
  '@type': 'BeautySalon',
  '@id': 'https://www.glitzandglamours.com/#salon',
  name: 'Glitz & Glamour Studio',
  url: 'https://www.glitzandglamours.com/',
  image: 'https://www.glitzandglamours.com/herobg.jpeg',
  telephone: '+1-760-290-5910',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '935 W San Marcos Blvd, Suite 101',
    addressLocality: 'San Marcos',
    addressRegion: 'CA',
    postalCode: '92078',
    addressCountry: 'US',
  },
} as const;
