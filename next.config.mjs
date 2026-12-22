// Only purpose: let a verification build write to its own output directory instead of the
// one the running preview server is serving. Without NEXT_DIST_DIR this is a no-op and the
// app builds to the default `.next` exactly as before.
/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
}

export default nextConfig

