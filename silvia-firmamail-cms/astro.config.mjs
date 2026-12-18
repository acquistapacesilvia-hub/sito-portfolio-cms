import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sanity from '@sanity/astro';

export default defineConfig({
  // i vecchi indirizzi rimandano ai nuovi, così i link già condivisi continuano a funzionare
  redirects: { '/reportage': '/personali', '/commercial': '/commissionati' },
  integrations: [
    sanity({
      projectId: 'on12iq4z',
      dataset: 'production',
      useCdn: false,
      apiVersion: '2024-01-01',
      studioBasePath: '/admin', // il pannello dei contenuti sarà su /admin
    }),
    react(),
  ],
});
