import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fonty pre PDF poukážku musia byť pribalené k webhooku na Verceli.
  outputFileTracingIncludes: {
    "/api/stripe-webhook": ["./assets/fonts/**/*"],
  },
  poweredByHeader: false,
  // Reklamy a odkazy majú viesť len na vlastnú doménu (jeden súhlas s cookies, jedny štatistiky).
  // Produkčnú adresu Vercelu trvalo presmerujeme, parametre (fbclid, utm) ostanú zachované.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "paradise-vianoce.vercel.app" }],
        destination: "https://paradise-vianoce.webpointsk.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
