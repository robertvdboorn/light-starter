import type { NextConfig } from "next";

if (!process.env.UNIFORM_API_KEY || !process.env.UNIFORM_PROJECT_ID) {
  console.warn(
    "\n⚠ UNIFORM_API_KEY or UNIFORM_PROJECT_ID is missing. Copy .env.example to .env and fill it in (see README).\n"
  );
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Don't let `next dev` write AGENTS.md / CLAUDE.md into the project
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    remotePatterns: [
      // Uniform Assets (US and EU: img.uniform.global, img.eu.uniform.global)
      { protocol: "https", hostname: "**.uniform.global" },

      // Add the hosts of any other DAM you connect, for example:
      // { protocol: "https", hostname: "res.cloudinary.com" },
      // { protocol: "https", hostname: "cdn.shopify.com" },
      // { protocol: "https", hostname: "images.ctfassets.net" },
      // { protocol: "https", hostname: "*.bynder.com" },
    ],
  },
  // Every locale a page can be served in: a global list of 100 market
  // locales (Next.js warns above 100), so most projects never need to touch it. A locale added in Uniform
  // (Settings → Locales) must also be in this list, or its URLs 404.
  // The codes must match the Uniform locale codes exactly.
  i18n: {
    locales: [
      // North America
      "en-US", "es-US", "en-CA", "fr-CA", "es-MX",
      // Latin America
      "pt-BR", "es-AR", "es-CL", "es-CO", "es-PE", "es-EC", "es-VE", "es-UY", "es-GT", "es-CR", "es-PA", "es-DO", "es-PR", "es-BO", "es-PY", "es-HN", "es-SV", "es-NI",
      // Western Europe
      "en-GB", "en-IE", "fr-FR", "de-DE", "de-AT", "de-CH", "fr-CH", "it-CH", "it-IT", "es-ES", "pt-PT", "nl-NL", "nl-BE", "fr-BE", "fr-LU", "de-LU", "ca-ES", "is-IS",
      // Nordics
      "da-DK", "sv-SE", "nb-NO", "fi-FI",
      // Central and Eastern Europe
      "pl-PL", "cs-CZ", "sk-SK", "hu-HU", "ro-RO", "bg-BG", "hr-HR", "sl-SI", "sr-RS", "el-GR", "et-EE", "lv-LV", "lt-LT", "uk-UA", "tr-TR", "ru-RU", "ru-KZ", "kk-KZ",
      // Middle East and Africa
      "ar-SA", "en-SA", "ar-AE", "en-AE", "ar-EG", "ar-MA", "fr-MA", "he-IL", "en-ZA", "en-NG", "en-KE", "ar-KW", "ar-QA", "ar-JO", "ar-LB", "fr-TN", "fr-DZ", "en-GH",
      // Asia Pacific
      "en-AU", "en-NZ", "ja-JP", "ko-KR", "zh-CN", "zh-TW", "zh-HK", "en-HK", "en-SG", "en-IN", "hi-IN", "th-TH", "vi-VN", "id-ID", "ms-MY", "en-MY", "en-PH", "en-PK", "fil-PH",
    ],
    defaultLocale: "en-US",
    // Don't redirect visitors based on their browser language: a listed
    // locale may not have any content in Uniform yet.
    localeDetection: false,
  },
};

export default nextConfig;
