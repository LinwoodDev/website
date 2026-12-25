import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import manifest from "./webmanifest.json";

const customHeadingIds = {
  name: "custom-heading-ids",
  element: {
    filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
    visit(node, context) {
      const lastChild = node.children.at(-1);
      if (lastChild?.type !== "text") return;

      const match = lastChild.value.match(/\s+\{\s*#([\w-]+)\s*\}$/);
      if (!match) return;

      context.setProperty(
        lastChild,
        "value",
        lastChild.value.slice(0, match.index),
      );
      context.setProperty(node, "id", match[1]);
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: "https://www.linwood.dev",
  // Opt in to the adjacent checkout while developing both projects locally.
  vite: process.env.LINWOOD_STYLE_LOCAL === "1" ? {
    resolve: {
      alias: {
        "@linwooddev/style": fileURLToPath(new URL("../style/packages/web", import.meta.url)).replaceAll("\\", "/"),
      },
    },
  } : {},
  experimental: {
    incrementalBuild: true,
  },
  image: {
    responsiveStyles: true,
    layout: "constrained",
  },
  markdown: {
    processor: satteri({
      hastPlugins: [customHeadingIds],
    }),
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (url) => !/^\/(imprint|privacypolicy)\/?$/.test(new URL(url).pathname),
    }),
    AstroPWAIntegration({
      filename: "offline.js",
      injectRegister: false,
      maximumFileSizeToCacheInBytes: 3000000,
      // PNG icons are already included by generateSW.globPatterns.
      includeManifestIcons: false,
      generateSW: {
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: "/404",
        ignoreURLParametersMatching: [/./],
        globIgnores: ["og/**", "sw.js"],
        globPatterns: [
          "**/*.{html,js,css,png,jpg,webp,svg,json,woff2,pf_fragment,pf_index,pf_meta,pagefind,wasm}",
          "fonts/Inter/Inter_18pt-{Regular,Bold,Light,Medium,SemiBold}.ttf",
        ],
      },
      experimental: {
        directoryAndTrailingSlashHandler: true,
      },
      registerType: "autoUpdate",
      manifest,
    }),
  ],
});
