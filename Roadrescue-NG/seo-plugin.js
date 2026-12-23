import { PAGE_DESCRIPTION, PAGE_TITLE, SITE_URL, faqs } from './src/data/site.ts'
import { services } from './src/data/services.ts'
import { DISPATCH_WHATSAPP } from './src/data/contact.ts'

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const naira = (amount) => `₦${amount.toLocaleString('en-NG')}`

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'AutomotiveBusiness',
  '@id': `${SITE_URL}/#business`,
  name: 'RoadRescue NG',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  logo: `${SITE_URL}/roadrescue-mark.svg`,
  description: PAGE_DESCRIPTION,
  telephone: `+${DISPATCH_WHATSAPP}`,
  areaServed: { '@type': 'City', name: 'Lagos', containedInPlace: { '@type': 'Country', name: 'Nigeria' } },
  address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00',
    closes: '23:59',
  },
  currenciesAccepted: 'NGN',
  paymentAccepted: 'Bank transfer, cash, POS',
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Roadside help',
    itemListElement: services.map((service) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: service.name },
      priceSpecification: { '@type': 'PriceSpecification', minPrice: service.estimateMin, maxPrice: service.estimateMax, priceCurrency: 'NGN' },
    })),
  },
}

// Search engines and link previews read the HTML before the app runs. This writes the
// title, share image, business details and the home page's own words into it.
// React replaces the words in #root as soon as it starts.
export default function seo() {
  let production = false
  return {
    name: 'roadrescue-seo',
    configResolved(config) { production = config.command === 'build' },
    transformIndexHtml(html) {
      const tags = `<title>${escape(PAGE_TITLE)}</title>
    <meta name="description" content="${escape(PAGE_DESCRIPTION)}" />
    <link rel="canonical" href="${SITE_URL}/" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="RoadRescue NG" />
    <meta property="og:locale" content="en_NG" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:title" content="Broken down in Lagos? RoadRescue NG" />
    <meta property="og:description" content="24/7 roadside assistance. Send your location on WhatsApp and get a price before anyone sets off." />
    <meta property="og:image" content="${SITE_URL}/og-image.png" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="The Lekki-Ikoyi Link Bridge drawn on a green road sign, with the words: Broken down in Lagos? Help with the price agreed first." />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`
      const words = `<main style="max-width:60rem;margin:0 auto;padding:1.5rem;font-family:sans-serif">
        <h1>Broken down in Lagos?</h1>
        <p>24/7 roadside assistance across Lagos: towing, tyre, battery and fuel.</p>
        <p>Pick the problem. We reply on WhatsApp with a price before anyone sets off.</p>
        <ul>${services.map((service) => `<li>${escape(service.name)}: ${naira(service.estimateMin)} to ${naira(service.estimateMax)}</li>`).join('')}</ul>
        <p>WhatsApp <a href="https://wa.me/${DISPATCH_WHATSAPP}">0901 648 6105</a>. In an emergency, call <a href="tel:112">112</a>.</p>
        <h2>Common questions</h2>
        ${faqs.map((item) => `<h3>${escape(item.question)}</h3><p>${escape(item.answer)}</p>`).join('')}
      </main>`
      const page = html.replace('<!--seo-->', () => tags)
      return production ? page.replace('<div id="root"></div>', () => `<div id="root">${words}</div>`) : page
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}/</loc></url>\n</urlset>\n` })
    },
  }
}
