import type { NextConfig } from 'next'

const path = require('path')
/** @type {import('next').NextConfig} */
// const withBundleAnalyzer = require('@next/bundle-analyzer')({
//   enabled: true,
// })
const isProduction = process.env.NODE_ENV === 'production'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: !isProduction,

  sassOptions: {
    loadPaths: [path.join(process.cwd(), 'styles')],
  },
  experimental: {
    optimizeCss: isProduction, // Yêu cầu đã cài 'cssnano'
    optimizePackageImports: ['@tanstack/react-query', 'libphonenumber-js'],
  },
  compiler: {
    styledComponents: {
      displayName: !isProduction, // Chỉ hiện tên khi dev
      ssr: true,
      minify: isProduction, // Tự minify khi prod
    },
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**',
      },
    ],
  },
  redirects: async () => {
    return [
      {
        source: '/api/cookies',
        destination: 'https://server-secure-data-nestjs.onrender.com/user/info-me',
        permanent: false,
      },
    ]
  },

  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://server-secure-data-nestjs.onrender.com https://www.google-analytics.com; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
        ],
      },
    ]
  },
}

// module.exports = withBundleAnalyzer(nextConfig)
module.exports = nextConfig
