/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://denisugiarto.my.id",
  generateRobotsTxt: true,
  generateIndexSitemaps: true,
  // Admin pages are internal: not in the sitemap. They carry a noindex meta tag instead of a
  // robots.txt Disallow, so crawlers can still read the noindex.
  exclude: ["/admin", "/admin/*"],
};
