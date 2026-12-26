import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './src/sanity/schema';

const singles = [
  { id: 'home', type: 'home', title: 'Home' },
  { id: 'reportagePage', type: 'reportagePage', title: 'Pagina Reportage' },
  { id: 'commercialPage', type: 'commercialPage', title: 'Pagina Commercial' },
  { id: 'valtellina', type: 'valtellinaPage', title: 'Pagina Valtellina' },
  { id: 'contact', type: 'contact', title: 'Get in touch' },
];
const archives = [
  { id: 'archiveReportage', type: 'archiveReportage', title: 'Archivio Reportage' },
  { id: 'archiveCommercial', type: 'archiveCommercial', title: 'Archivio Commercial' },
];

export default defineConfig({
  name: 'default',
  title: 'Silvia Acquistapace',
  projectId: 'on12iq4z',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Contenuti')
          .items([
            ...singles.map((s) =>
              S.listItem().title(s.title).id(s.id).child(S.document().schemaType(s.type).documentId(s.id))
            ),
            S.divider(),
            S.documentTypeListItem('project').title('Progetti'),
            ...archives.map((s) =>
              S.listItem().title(s.title).id(s.id).child(S.document().schemaType(s.type).documentId(s.id))
            ),
          ]),
    }),
  ],
  schema: { types: schemaTypes },
});
