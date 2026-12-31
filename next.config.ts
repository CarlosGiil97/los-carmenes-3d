import type { NextConfig } from "next";

const config: NextConfig = {
  outputFileTracingIncludes: { "/og/[codigo]": ["./assets/**"] },
  async headers() {
    return [{ source: "/vendor/:f*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};
export default config;
