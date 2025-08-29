import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    domains: ['images.unsplash.com', 'i.pravatar.cc', 'localhost', 'api.cwp.tlmtech.dev'],
  },
}

export default nextConfig
