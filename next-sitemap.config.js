/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://hdcong.vercel.app/',
  generateRobotsTxt: true,
  // Pages that are `noindex`: keep in step with app/(auth) and app/(other)
  exclude: [
    '/accounts',
    '/account-clouds',
    '/admin/*',
    '/debts',
    '/finances',
    '/profile',
    '/weddings',
    '/blog',
    '/login',
    '/register',
    '/secure',
    '/manifest.webmanifest',
  ],
  transform: async (config, path) => {
    if (path === '/') {
      return {
        loc: path,
        changefreq: 'daily',
        priority: 1,
        lastmod: new Date().toISOString(),
      };
    }
    return {
      loc: path,
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: new Date().toISOString(),
    };
  }
}
