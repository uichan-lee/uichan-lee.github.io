import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkObsidian from './src/plugins/remark-obsidian.ts';
import rehypeObsidianCallouts from './src/plugins/rehype-obsidian-callouts.ts';

export default defineConfig({
  site: 'https://uichan-lee.github.io',
  trailingSlash: 'always',
  integrations: [react(), mdx(), sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkObsidian],
      rehypePlugins: [
        [rehypeKatex, { strict: false }],
        rehypeObsidianCallouts,
      ],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      defaultColor: false,
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ko'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
