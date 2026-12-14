import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProduction ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.r2.cloudflarestorage.com https://*.backblazeb2.com",
  "media-src 'self' blob: https://*.supabase.co https://*.r2.cloudflarestorage.com https://*.backblazeb2.com",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "frame-src https://www.youtube-nocookie.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProduction ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  ...(isProduction
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]
    : []),
];

const nextConfig: NextConfig = {
  // The browser viewer bundles pdfjs-dist's worker. Keep its server OCR copy
  // separate so externalizing the Node implementation does not break that URL.
  serverExternalPackages: ['pdfjs-server', '@napi-rs/canvas', 'sharp', 'tesseract.js', 'tesseract.js-core'],
  outputFileTracingIncludes: {
    '/api/practice-exams/physics-pc1/pdf': ['./data/question-banks/bfi04-final-header.pdf'],
    '/api/admin/worksheets/*': ['./node_modules/pdfjs-server/**/*', './node_modules/@tesseract.js-data/spa/**/*', './node_modules/tesseract.js/**/*', './node_modules/tesseract.js-core/**/*'],
    '/api/admin/question-bank': ['./node_modules/pdfjs-server/**/*', './node_modules/@tesseract.js-data/spa/**/*', './node_modules/tesseract.js/**/*', './node_modules/tesseract.js-core/**/*'],
    '/api/cron/question-bank': ['./node_modules/pdfjs-server/**/*', './node_modules/@tesseract.js-data/spa/**/*', './node_modules/tesseract.js/**/*', './node_modules/tesseract.js-core/**/*'],
  },
  // Safari 17 must receive PWA metadata in the initial <head> when installing.
  // Disable metadata streaming, not page/content streaming.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }],
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/manifest.webmanifest',
        headers: [{ key: 'Content-Type', value: 'application/manifest+json' }],
      },
      { source: '/(.*)', headers: securityHeaders },
    ];
  },
};

export default nextConfig;
