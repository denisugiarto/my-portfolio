import withBundleAnalyzer from "@next/bundle-analyzer";
import withSvgr from "next-plugin-svgr";

const withBundleAnalyzerConfig = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
  analyzerMode: "static",
  reportFilename: "analyze/nodejs.html",
});

const nextConfig = withBundleAnalyzerConfig(
  withSvgr({
    reactStrictMode: true,
    images: {
      minimumCacheTTL: 86400,
      formats: ["image/avif", "image/webp"],
      remotePatterns: [
        {
          protocol: "https",
          hostname: "media.dev.to",
          port: "",
          pathname: "/dynamic/**",
        },
        {
          protocol: "https",
          hostname: "media2.dev.to",
          port: "",
          pathname: "/dynamic/**",
        },
        {
          protocol: "https",
          hostname: "cdn.sanity.io",
          port: "",
          pathname: "/images/**",
        },
      ],
    },
    compress: true,
    poweredByHeader: false,
    // Old standalone pages now live as sections on the home page (owner-approved, design v4).
    // Hashes match the section ids in app/page.tsx (same ids for EN and ID).
    async redirects() {
      return [
        { source: "/experience", destination: "/#pengalaman", permanent: true },
        { source: "/contact", destination: "/#kontak", permanent: true },
      ];
    },
    // Self-hosted font subsets (public/fonts): long cache; rename the file when it changes.
    async headers() {
      return [
        {
          source: "/fonts/:file*",
          headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
        },
      ];
    },
    // Optimize bundle splitting
    experimental: {
      optimizePackageImports: [
        "@icons-pack/react-simple-icons",
        "lucide-react",
        "framer-motion",
      ],
      // Optimize CSS loading
      optimizeCss: true,
    },
  }),
);

export default nextConfig;
