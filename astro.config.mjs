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
      },
      sidebar: [
        {
          label: 'Starter path',
          items: [
            { label: 'Problem solving', slug: 'mindset/problem-solving' },
            { label: 'Terminal & directories', slug: 'developer-tools/terminal' },
            { label: 'Branches & base branch', slug: 'git-github/branches' },
            { label: 'Contributing guides', slug: 'open-source/contributing' },
            { label: 'Write your first PR', slug: 'git-github/pull-requests' },
            { label: 'Respond to review', slug: 'git-github/reviews' },
          ],
        },
        {
          label: 'Workspace',
          items: [
            { label: 'Practice: First PR', link: '/practice/first-pr/' },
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
      ],
      pagefind: true,
    }),
    react(),
  ],
});
