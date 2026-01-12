/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:8000/:path*',
      },
      {
        source: '/auth/:path*',
        destination: 'http://127.0.0.1:8000/auth/:path*',
      },
      {
        source: '/register',
        destination: 'http://127.0.0.1:8000/register',
      },
      {
        source: '/token',
        destination: 'http://127.0.0.1:8000/token',
      },
      {
        source: '/tasks/:path*',
        destination: 'http://127.0.0.1:8000/tasks/:path*',
      },
    ]
  },
}

module.exports = nextConfig