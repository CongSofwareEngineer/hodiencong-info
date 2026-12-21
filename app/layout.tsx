import '@/app/globals.css'
// import '@/app/globals.scss'

import '@/styles/globals.scss'
import '@/styles/overrides.scss'
import { Metadata, Viewport } from 'next'
// import { Inter  } from 'next/font/google'
import Script from 'next/script'

import ClientRender from '@/components/ClientRender'
import ReactQueryProvider from '@/components/ReactQueryProvider'
import { SITE_CONFIG } from '@/config/site'
import { INFO_CONTACT } from '@/constants/app'
import { Providers } from '@/components/ThemeProvider'
import PreLoadData from '@/components/PreLoadData'
import { beVietnamPro, chakraPetch, jetBrainsMono, oswald } from '@/config/fonts'
// const inter = Inter({
//   subsets: ['latin'],
//   variable: '--font-inter',
// })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: SITE_CONFIG.title,
    template: `%s - ${SITE_CONFIG.title}`,
  },
  description: SITE_CONFIG.description,
  keywords: SITE_CONFIG.keywords,

  openGraph: {
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    emails: INFO_CONTACT.Mail,
    phoneNumbers: ['+84392225405'],
    siteName: SITE_CONFIG.title,
    locale: 'en_US',
    images: {
      url: SITE_CONFIG.thumbnail,
      width: 1200,
      height: 630,
      alt: SITE_CONFIG.title,
    },
    url: SITE_CONFIG.url,
    countryName: 'Vietnamese',
    type: 'website',
  },
  bookmarks: SITE_CONFIG.url,
  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  applicationName: SITE_CONFIG.title,
  icons: {
    icon: [
      { url: SITE_CONFIG.icon, sizes: '48x48' },
      { url: '/192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: { url: SITE_CONFIG.icon },
    apple: { url: SITE_CONFIG.appleIcon, sizes: '180x180' },
  },
  // manifest: '/manifest.ts',
  twitter: {
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    images: { url: SITE_CONFIG.thumbnail, alt: SITE_CONFIG.title },
    site: SITE_CONFIG.url,
  },
  appleWebApp: {
    title: SITE_CONFIG.title,
    capable: true,
  },
  // <meta name="google-site-verification" content="-SD7kSWHZKEXxbtkWRvn1r5wtOy8o6Gv0wDuA_ituHk" />
  verification: {
    // google: 'YXX_WFs2UUKUX0hoW9cYgZsaKYARrlvneVgGWm7eGx8',
    google: process.env.NEXT_PUBLIC_MODE_PRODUCTION ? '-SD7kSWHZKEXxbtkWRvn1r5wtOy8o6Gv0wDuA_ituHk' : '',
    // me:'YXX_WFs2UUKUX0hoW9cYgZsaKYARrlvneVgGWm7eGx8'
  },
}

export const viewport: Viewport = {
  themeColor: '#03040b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  colorScheme: 'dark',
  userScalable: false,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // <html className={`${inter.variable} `} suppressHydrationWarning lang='vi'>
    <html suppressHydrationWarning className={`${oswald.variable} ${beVietnamPro.variable} ${chakraPetch.variable} ${jetBrainsMono.variable}`} lang='en'>
      <head>
        {/* {process.env.NEXT_PUBLIC_MODE_PRODUCTION && <GoogleTagManager gtmId='GTM-5V3MQKJS' />} */}
        {process.env.NEXT_PUBLIC_MODE_PRODUCTION && (
          <>
            <Script id='gtm-script' strategy='beforeInteractive'>
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-5V3MQKJS');`}
            </Script>
          </>
        )}

        {process.env.NEXT_PUBLIC_MODE_PRODUCTION && (
          <>
            {/* <GoogleAnalytics gaId='GTM-5V3MQKJS' /> */}
            <>
              <Script async src='https://www.googletagmanager.com/gtag/js?id=G-33FPFZ43ND' />
              <Script id='gtm-script' strategy='beforeInteractive'>
                {`  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-33FPFZ43ND');`}
              </Script>
            </>
          </>
        )}

        {process.env.NEXT_PUBLIC_MODE_PRODUCTION && (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@type': 'Person',
                  name: SITE_CONFIG.title,
                  url: SITE_CONFIG.url,
                  logo: SITE_CONFIG.images,
                  description: SITE_CONFIG.description,
                  address: {
                    '@type': 'PostalAddress',
                    streetAddress: 'Tân Bình',
                    addressLocality: 'Sài Gòn',
                    addressCountry: 'Việt nam',
                  },
                  contactPoint: {
                    '@type': 'ContactPoint',
                    telephone: '+84-392-225-405',
                    contactType: INFO_CONTACT.Mail,
                  },
                }),
              }}
              type='application/ld+json'
            />
          </>
        )}
      </head>

      <body className='bg-base-100 text-base-content'>
        {process.env.NEXT_PUBLIC_MODE_PRODUCTION && (
          <>
            {/* Google Tag Manager (noscript) */}
            <noscript>
              <iframe
                height='0'
                src='https://www.googletagmanager.com/ns.html?id=GTM-5V3MQKJS'
                style={{ display: 'none', visibility: 'hidden' }}
                width='0'
              />
            </noscript>
            {/* End Google Tag Manager (noscript) */}
          </>
        )}
        <ReactQueryProvider>
          <Providers>
            <ClientRender>{children}</ClientRender>
            <PreLoadData />
          </Providers>
        </ReactQueryProvider>
      </body>
    </html>
  )
}
