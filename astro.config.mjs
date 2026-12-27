import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

export default defineConfig({
  adapter: vercel({
    webAnalytics: { enabled: false },
  }),
  security: {
    checkOrigin: false, // Enforced explicitly inside /api/* routes with consistent JSON 403 responses
  },
  integrations: [
    starlight({
      title: 'DevAtlas',
      favicon: '/favicon.svg',
      description:
        'Practice writing a credible first open-source pull request with multilingual guidance in Kannada, Hindi, or English.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'English',
          lang: 'en',
        },
      },
      customCss: ['./src/styles/custom.css'],
      components: {
        Footer: './src/components/SiteFooter.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      sidebar: [
        {
          label: '1. Developer Mindset',
          items: [
            { label: 'Problem solving', slug: 'mindset/problem-solving' },
            { label: 'Minimal debugging', slug: 'mindset/debugging' },
            { label: 'Reading docs', slug: 'mindset/reading-docs' },
          ],
        },
        {
          label: '2. Developer Tools',
          items: [
            { label: 'Terminal & directories', slug: 'developer-tools/terminal' },
            { label: 'Linux paths & permissions', slug: 'developer-tools/linux' },
            { label: 'Editor breakpoints', slug: 'developer-tools/editors' },
            { label: 'Packages & lockfiles', slug: 'developer-tools/packages' },
          ],
        },
        {
          label: '3. Git & GitHub',
          items: [
            { label: 'Tree, index & commits', slug: 'git-github/basics' },
            { label: 'Branches & base branch', slug: 'git-github/branches' },
            { label: 'Write your first PR', slug: 'git-github/pull-requests' },
            { label: 'Respond to review', slug: 'git-github/reviews' },
          ],
        },
        {
          label: '4. Open Source',
          items: [
            { label: 'Evaluate repositories', slug: 'open-source/discovery' },
            { label: 'Contributing guides', slug: 'open-source/contributing' },
            { label: 'Maintaining projects', slug: 'open-source/maintaining' },
          ],
        },
        {
          label: '5. Stacks & Engineering',
          items: [
            { label: 'Stack trade-offs', slug: 'technology-stacks/architecture' },
            { label: 'Regression testing', slug: 'engineering/testing' },
            { label: 'Diagnose failed CI/CD', slug: 'engineering/ci-cd' },
            { label: 'Deployment rollbacks', slug: 'engineering/deployment' },
          ],
        },
        {
          label: '6. AI & MCP Engineering',
          items: [
            { label: 'Review AI-generated code', slug: 'ai/coding-agents' },
            { label: 'Read-only MCP tool calls', slug: 'ai/mcp' },
          ],
        },
        {
          label: 'Practice & Tools',
          items: [
            { label: 'Practice: First PR', link: '/practice/first-pr/' },
            { label: 'Engineering Simulator', link: '/practice/simulator/' },
            { label: 'Mentor', link: '/mentor/' },
            { label: 'Repo Explorer', link: '/explorer/' },
            { label: 'Progress', link: '/progress/' },
            { label: 'Privacy & Data', link: '/privacy/' },
          ],
        },
      ],
      head: [
        {
          tag: 'meta',
          attrs: { name: 'color-scheme', content: 'light dark' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: 'anonymous',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500&family=Noto+Sans+Kannada:wght@400;500&display=swap',
          },
        },
      ],
      pagefind: true,
    }),
    react(),
  ],
});
