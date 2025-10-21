/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  env: {
    WHOP_APP_ID: process.env.WHOP_APP_ID,
    WHOP_APP_SECRET: process.env.WHOP_APP_SECRET,
    WHOP_APP_URL: process.env.WHOP_APP_URL,
    WHOP_WEBHOOK_SECRET: process.env.WHOP_WEBHOOK_SECRET,
  },
}

module.exports = nextConfig
