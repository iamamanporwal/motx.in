const year = 'public, max-age=31536000, immutable'
/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  trailingSlash: false,
  // Images are pre-built (npm run images) or served by Sanity's CDN, so no optimiser bill.
  images: { unoptimized: true },
  // Taxi stories moved under Journeys on 25 Dec 2026.
  async redirects() {
    return ['', '/hi'].map((l) => ({ source: `${l}/taxi/:path*`, destination: `${l}/journeys/taxi/:path*`, permanent: true }))
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        ],
      },
      { source: '/fonts/:f*', headers: [{ key: 'Cache-Control', value: year }] },
      // Art keeps its filename when re-exported, so cache for a month and revalidate in the background.
      { source: '/img/:f*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }] },
    ]
  },
}
