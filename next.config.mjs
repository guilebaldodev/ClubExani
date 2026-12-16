/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  async headers() {
    return ["/plataforma/:path*", "/panel-de-control/:path*", "/admin/:path*", "/registro"].map(source => ({
      source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
images: {
    domains: ["res.cloudinary.com"],
  },

    typescript: {
    ignoreBuildErrors: true, 
  },
     eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;

