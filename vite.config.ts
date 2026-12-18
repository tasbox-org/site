import path from "node:path";
import mdx from "@mdx-js/rollup";
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import remarkDirective from "remark-directive";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import { defineConfig } from "vite";
import { blogPostsGenerator, blogPostsStaticAssetCopy } from "./config/blog-posts-plugin.ts";
import { guidesGenerator } from "./config/guides-plugin.ts";
import { remarkAdmonition } from "./src/theme/admonition/remark-admonition.ts";
import { rehypeMdxPrism } from "./src/theme/prisma/rehype-mdx-prism.ts";

export default defineConfig({
  plugins: [
    {
      ...mdx({
        jsx: true,
        jsxImportSource: "solid-js",
        providerImportSource: "solid-mdx",
        remarkPlugins: [remarkGfm, remarkFrontmatter, remarkDirective, remarkAdmonition],
        rehypePlugins: [rehypeMdxPrism],
      }),
      enforce: "pre",
    },
    blogPostsGenerator(),
    guidesGenerator(),
    solidStart({
      extensions: ["mdx", "md"],
    }),
    nitro({
      preset: "cloudflare-module",
      cloudflare: {
        wrangler: {
          name: "tasbox",
          compatibility_date: "2026-05-01",
          observability: {
            enabled: true,
          },
          previews: {}
        },
      },
    }),
    blogPostsStaticAssetCopy(),
  ],
  resolve: {
    alias: {
      "#components": path.resolve(import.meta.dirname, "./src/components"),
      "#theme": path.resolve(import.meta.dirname, "./src/theme"),
      "#data": path.resolve(import.meta.dirname, "./src/data"),
      "#hooks": path.resolve(import.meta.dirname, "./src/hooks"),
      "#types": path.resolve(import.meta.dirname, "./src/types"),
      "#helpers": path.resolve(import.meta.dirname, "./src/helpers"),
    },
  },
  css: {
    modules: {
      localsConvention: "camelCaseOnly",
    },
  },
  optimizeDeps: {
    include: ["solid-markdown > micromark", "solid-markdown > unified"],
  },
});
