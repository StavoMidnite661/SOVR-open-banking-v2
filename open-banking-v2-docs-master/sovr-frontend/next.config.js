/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  
  // FAPI Security Headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' fonts.gstatic.com data:; connect-src 'self' https://*.stripeopenbanking.com https://*.sovrpay.com"
          }
        ]
      }
    ]
  },
  
  // Environment variables
  env: {
    FAPI_COMPLIANCE_MODE: 'strict',
    MTLS_ENABLED: 'true',
    JWS_SIGNING_ENABLED: 'true'
  },
  
  // Image optimization for bank logos
  images: {
    domains: ['cdn.sovrpay.com', 'assets.sovrpay.com'],
    formats: ['image/webp', 'image/avif']
  }
}

module.exports = nextConfig
