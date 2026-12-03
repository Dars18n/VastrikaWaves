/*
 * Site-wide settings for Vastrika Waves.
 * Anything wrapped in [square brackets] is a PLACEHOLDER for information we do not have yet.
 * Replace it here once and it updates on every page that uses it.
 */
window.SITE = {
  name: 'Vastrika Waves',
  tagline: 'Weaving India Together',
  motto: 'Handpicked with Love',
  contact: {
    phone: '[Add phone number]',
    whatsapp: '[Add WhatsApp number]',
    email: '[Add support email]',
    address: '[Add studio / registered address]',
    hours: '[Add support hours, e.g. Mon–Sat, 10 AM – 7 PM IST]',
  },
  social: {
    instagram: '', // e.g. 'https://instagram.com/yourhandle' - icon hidden while empty
    facebook: '',
    youtube: '',
    pinterest: '',
  },
  shipping: { freeAbove: 0, days: '3–7 working days', returnWindowDays: 7 },
  // Header / footer navigation. `href` is relative to the site root.
  nav: [
    { label: 'Collections', href: 'pages/collections.html', key: 'collections' },
    { label: 'Silks', href: 'pages/shop.html?weave=Kanjivaram', key: 'silks' },
    { label: 'Handloom', href: 'pages/shop.html?weave=Linen', key: 'handloom' },
    { label: 'Weavers', href: 'pages/weavers.html', key: 'weavers' },
    { label: 'Our Story', href: 'pages/about.html', key: 'about' },
  ],
  weaves: ['Banarasi', 'Kanjivaram', 'Chanderi', 'Organza', 'Linen'],
  occasions: ['Bridal & Trousseau', 'Festive Silks', 'Handloom Heritage', 'Contemporary Drapes'],
};
