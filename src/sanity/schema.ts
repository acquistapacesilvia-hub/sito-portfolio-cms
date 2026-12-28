import { defineType, defineField } from 'sanity';

const sections = [
  { title: 'Personali', value: 'reportage' },
  { title: 'Commercial', value: 'commercial' },
];

const localizedText = defineType({
  name: 'localizedText', title: 'Testo IT / EN', type: 'object',
  fields: [
    { name: 'it', title: 'Italiano', type: 'text', rows: 4 },
    { name: 'en', title: 'English', type: 'text', rows: 4 },
  ],
});

const showreel = defineField({
  name: 'showreelUrl', title: 'Showreel italiano (link Vimeo o YouTube)', type: 'url',
  description: 'Incolla il link del video. Se è vuoto, il sito mostra un riquadro grigio.',
});

const showreelFile = defineField({
  name: 'showreelFile', title: 'Showreel italiano (carica il video)', type: 'file', options: { accept: 'video/mp4,video/webm' },
  description: 'Carica un mp4 (meglio sotto i 60 MB). Se c\'è un video caricato, ha la precedenza sul link.',
});

const showreelEn = defineField({
  name: 'showreelUrlEn', title: 'Showreel inglese (link Vimeo o YouTube)', type: 'url',
  description: 'Facoltativo. Se lo lasci vuoto, in inglese si vede il showreel italiano.',
});

const showreelFileEn = defineField({
  name: 'showreelFileEn', title: 'Showreel inglese (carica il video)', type: 'file', options: { accept: 'video/mp4,video/webm' },
  description: 'Facoltativo. È il video che vedono i visitatori con il sito in inglese (EN). Se lo lasci vuoto, vedono quello italiano.',
});

const showreelFileMobile = defineField({
  name: 'showreelFileMobile', title: 'Showreel italiano per telefono (video verticale, facoltativo)', type: 'file', options: { accept: 'video/mp4,video/webm' },
  description: 'Si vede solo da telefono. Se lo lasci vuoto, anche da telefono si vede il showreel italiano normale.',
});

const showreelFileMobileEn = defineField({
  name: 'showreelFileMobileEn', title: 'Showreel inglese per telefono (video verticale, facoltativo)', type: 'file', options: { accept: 'video/mp4,video/webm' },
  description: 'Si vede solo da telefono con il sito in inglese. Se lo lasci vuoto, si vede quello italiano per telefono.',
});

const galleryImage = {
  type: 'image', options: { hotspot: true },
  fields: [
    { name: 'altDark', type: 'image', title: 'Versione per il tema scuro (facoltativa)',
      description: 'Per i disegni o i PNG neri che nel tema scuro non si vedono: carica qui la versione chiara (bianca). Sul sito esce questa quando è attivo il tema scuro, e l\'immagine principale quando è attivo il chiaro.' },
    { name: 'withPrevious', type: 'boolean', title: 'Vecchio sistema: unita alla foto prima', initialValue: false,
      hidden: ({ parent }: any) => !parent?.withPrevious,
      description: 'Spunta per unire questa foto alla precedente (stessa altezza, una accanto all\'altra). Usalo per le sequenze.' },
  ],
};

const gallerySequence = defineType({
  name: 'gallerySequence', title: 'Sequenza (più foto insieme)', type: 'object',
  fields: [
    defineField({ name: 'images', title: 'Foto della sequenza', type: 'array', of: [{ type: 'image', options: { hotspot: true } }], options: { layout: 'grid' },
      description: 'Trascina qui tutte le foto della sequenza. Sul sito restano sempre vicine, nell\'ordine che vedi qui.', validation: (r) => r.min(2) }),
  ],
  preview: { select: { images: 'images' }, prepare: ({ images }: any) => ({ title: `Sequenza di ${images?.length || 0} foto`, media: images?.[0] }) },
});

const galleryVideo = defineType({
  name: 'galleryVideo', title: 'Video', type: 'object',
  fields: [
    defineField({ name: 'file', title: 'Carica il video', type: 'file', options: { accept: 'video/mp4,video/webm' },
      description: 'Un mp4 (meglio sotto i 60 MB). Se carichi un file, ha la precedenza sul link.' }),
    defineField({ name: 'url', title: 'Oppure link YouTube / Vimeo', type: 'url' }),
    defineField({ name: 'format', title: 'Formato del video', type: 'string', initialValue: 'wide',
      options: { layout: 'radio', list: [
        { title: 'Orizzontale 16:9', value: 'wide' }, { title: 'Verticale 9:16', value: 'tall' },
        { title: 'Quadrato 1:1', value: 'square' }, { title: 'Verticale 4:5', value: 'portrait' },
        { title: 'Larghezza intera (proporzioni originali, per far vedere bene un lavoro)', value: 'full' } ] } }),
    defineField({ name: 'caption', title: 'Riga di contesto sotto (italiano, facoltativa)', type: 'string' }),
    defineField({ name: 'captionEn', title: 'Riga di contesto sotto (inglese, facoltativa)', type: 'string' }),
    defineField({ name: 'loop', title: 'Parte da solo, in loop e senza audio', type: 'boolean', initialValue: false,
      description: 'Se è spento, il video ha i comandi (play, audio, schermo intero).' }),
  ],
  preview: { select: { title: 'format' }, prepare: ({ title }) => ({ title: 'Video (' + (title || 'wide') + ')' }) },
});

const archiveLink = defineType({
  name: 'archiveLink', title: 'Link a un post (Instagram)', type: 'object',
  fields: [
    defineField({ name: 'image', title: 'Immagine di anteprima', type: 'image', options: { hotspot: true },
      description: 'Carica la foto o uno screenshot del post: è quello che si vede nell\'archivio.', validation: (r) => r.required() }),
    defineField({ name: 'url', title: 'Link del post', type: 'url', description: 'Incolla l\'indirizzo del post Instagram (comincia con https://).',
      validation: (r) => r.required().uri({ scheme: ['https'] }) }),
    defineField({ name: 'video', title: 'Video di anteprima (facoltativo)', type: 'file', options: { accept: 'video/mp4,video/webm' },
      description: 'Un mp4 breve (sotto i 10 MB), meglio con le stesse proporzioni dell\'immagine di anteprima. Parte da solo, senza audio, in loop. Non si può ingrandire: al clic si apre il link. L\'immagine resta come copertina mentre il video si carica.' }),
    defineField({ name: 'label', title: 'Scritta sotto l\'immagine (facoltativa)', type: 'string', initialValue: 'Instagram' }),
  ],
  preview: { select: { media: 'image', title: 'label', subtitle: 'url' }, prepare: ({ media, title, subtitle }) => ({ media, title: title || 'Link', subtitle }) },
});

const project = defineType({
  name: 'project', title: 'Progetto', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titolo', type: 'string', description: 'Compare sopra la copertina quando si passa il mouse.', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Indirizzo della pagina', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({ name: 'section', title: 'Sezione', type: 'string', options: { list: sections, layout: 'radio' }, validation: (r) => r.required() }),
    defineField({ name: 'featured', title: 'Mostra tra i Main projects', type: 'boolean', initialValue: true }),
    defineField({ name: 'order', title: 'Posizione (1 = primo)', type: 'number' }),
    defineField({ name: 'homeFeatured', title: 'Mostra nella Home (Progetti in evidenza)', type: 'boolean', initialValue: false, description: 'Se non ne spunti nessuno, la Home mostra i primi 4 Main projects.' }),
    defineField({ name: 'homeOrder', title: 'Posizione nella Home (1 = primo)', type: 'number' }),
    defineField({ name: 'homeImages', title: 'Foto, video o GIF per la Home (facoltativo)', type: 'array', of: [{ type: 'image', title: 'Foto', options: { hotspot: true } }, { type: 'file', name: 'homeFile', title: 'Video o GIF', options: { accept: 'video/mp4,video/webm,image/gif' } }], validation: (r) => r.max(4), description: 'Fino a 4 elementi (foto, video o GIF) che nella Home nuova compaiono affiancati a schermo intero. Video e GIF partono da soli, in loop. Se le lasci vuote, il sito sceglie da solo tra copertina e galleria.' }),
    defineField({ name: 'period', title: 'Periodo', type: 'string', description: 'Es. 02.2025 - 06.2025 oppure 03.2024 - On going' }),
    defineField({ name: 'categories', title: 'Categorie', type: 'string', description: 'Es. Motion design / Event' }),
    defineField({ name: 'categoriesEn', title: 'Categorie (inglese)', type: 'string', description: 'Facoltativo. Se lo lasci vuoto, le parole più comuni (fotografia, curatela, post-produzione…) vengono tradotte da sole.' }),
    defineField({ name: 'cover', title: 'Copertina', type: 'image', options: { hotspot: true } }),
    showreelFile,
    showreel,
    showreelFileEn,
    showreelEn,
    showreelFileMobile,
    showreelFileMobileEn,
    defineField({ name: 'client', title: 'Cliente (italiano)', type: 'string' }),
    defineField({ name: 'clientEn', title: 'Client (English)', type: 'string', description: 'Se lo lasci vuoto, il sito usa il testo italiano.' }),
    defineField({ name: 'year', title: 'Anno (italiano)', type: 'string' }),
    defineField({ name: 'yearEn', title: 'Year (English)', type: 'string', description: 'Se lo lasci vuoto, il sito usa il testo italiano.' }),
    defineField({ name: 'roles', title: 'Ruoli (italiano)', type: 'string' }),
    defineField({ name: 'rolesEn', title: 'Roles (English)', type: 'string', description: 'Es. Visual Research - Photography - Editorial. Se lo lasci vuoto, il sito usa il testo italiano.' }),
    defineField({ name: 'description', title: 'Descrizione', type: 'localizedText' }),
    defineField({ name: 'gallery', title: 'Galleria (foto e video)', type: 'array', of: [galleryImage, { type: 'gallerySequence' }, { type: 'galleryVideo' }], options: { layout: 'grid' },
      description: 'Per aggiungere un video usa il pulsante Add item e scegli Video. Foto e video compaiono sul sito nello stesso ordine che vedi qui. Per spostarle, trascinale con la maniglia (i sei puntini) in alto a sinistra di ogni foto.' }),
  ],
  preview: { select: { title: 'title', subtitle: 'section', media: 'cover' } },
});

const archiveDoc = (name: string, title: string) =>
  defineType({
    name, title, type: 'document',
    fields: [
      defineField({ name: 'images', title: 'Foto e video (' + title + ')', type: 'array', options: { layout: 'grid' },
        description: 'Trascina qui più foto insieme. Per un video usa Add item e scegli Video. Compaiono sul sito nello stesso ordine che vedi qui: per spostarli, trascinali con la maniglia (i sei puntini).',
        of: [{ type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', type: 'string', title: 'Descrizione breve (facoltativa)' }, { name: 'caption', type: 'string', title: 'Riga di contesto sotto (italiano, facoltativa)', description: 'Es. Parigi, aprile 2024. Una riga sotto alla foto.' }, { name: 'captionEn', type: 'string', title: 'Riga di contesto sotto (inglese, facoltativa)' }] }, { type: 'galleryVideo' }, { type: 'archiveLink' }] }),
    ],
    preview: { prepare: () => ({ title }) },
  });

const home = defineType({
  name: 'home', title: 'Home', type: 'document',
  fields: [
    defineField({ name: 'homeStyle', title: 'Stile della Home', type: 'string', initialValue: 'classic',
      options: { layout: 'radio', list: [{ title: 'Classica (quella di prima: showreel + testo + progetti)', value: 'classic' }, { title: 'Nuova (foto o video di apertura, progetti a tutta pagina)', value: 'new' }] },
      description: 'Puoi cambiare quando vuoi, non si perde niente.' }),
    defineField({ name: 'heroImage', title: 'Foto di apertura (solo stile Nuova)', type: 'image', options: { hotspot: true },
      description: 'La foto a tutto schermo. Se la lasci vuota uso la copertina del primo progetto in evidenza.' }),
    defineField({ name: 'heroVideo', title: 'Video di apertura (solo stile Nuova, facoltativo)', type: 'file', options: { accept: 'video/mp4,video/webm' },
      description: 'Se lo carichi, parte al posto della foto (in loop, senza audio). La foto resta come immagine mentre il video si carica.' }),
    defineField({ name: 'heroFocus', title: 'Apertura interattiva con la frase (solo stile Nuova)', type: 'boolean', initialValue: false,
      description: 'Se la attivi, al posto di foto/video c\u2019\u00e8 uno sfondo nero sfumato con la tua frase: si mette a fuoco dove passi il mouse o tocchi.' }),
    defineField({ name: 'heroLook', title: 'Sfondo dell\u2019apertura interattiva', type: 'string', initialValue: '4',
      options: { layout: 'radio', list: [{ title: '1 \u2014 Luce dall\u2019alto', value: '1' }, { title: '2 \u2014 Luce laterale', value: '2' }, { title: '3 \u2014 Doppia luce', value: '3' }, { title: '4 \u2014 Quasi nero', value: '4' }] } }),
    defineField({ name: 'heroPhraseIt', title: 'Frase di apertura (italiano)', type: 'string', description: 'Se vuota: \u201cInguaribile ricercatrice della realt\u00e0, in tutte le sue sfaccettature.\u201d' }),
    defineField({ name: 'heroPhraseEn', title: 'Frase di apertura (inglese)', type: 'string', description: 'Se vuota: \u201cIncurable seeker of reality, in all its facets.\u201d' }),
    showreelFile, showreel, showreelFileEn, showreelEn, showreelFileMobile, showreelFileMobileEn, defineField({ name: 'about', title: 'Testo "Chi sono"', type: 'localizedText',
    description: 'Le parole "personali" e "commissionati" (in inglese "personal" e "commissioned") diventano link in automatico.' })],
  preview: { prepare: () => ({ title: 'Home' }) },
});

const sectionPage = (name: string, title: string) =>
  defineType({
    name, title, type: 'document',
    fields: [showreelFile, showreel, showreelFileEn, showreelEn, showreelFileMobile, showreelFileMobileEn, defineField({ name: 'intro', title: 'Testo introduttivo', type: 'localizedText' })],
    preview: { prepare: () => ({ title }) },
  });

const vtText = defineType({
  name: 'valtellinaText', title: 'Testo', type: 'object',
  fields: [defineField({ name: 'text', title: 'Testo IT / EN', type: 'localizedText' })],
  preview: { select: { t: 'text.it' }, prepare: ({ t }) => ({ title: t || 'Testo' }) },
});

const valtellinaPage = defineType({
  name: 'valtellinaPage', title: 'Pagina Valtellina', type: 'document',
  fields: [
    defineField({ name: 'intro', title: 'Testo sotto la prima foto', type: 'localizedText' }),
    defineField({ name: 'items', title: 'Foto e testi', type: 'array', options: { layout: 'grid' },
      description: 'La prima foto è quella grande in alto. Le altre vanno a coppie, in ordine. Per mettere un testo in mezzo: Add item → Testo. Per spostare: trascina con la maniglia (i sei puntini).',
      of: [{ type: 'image', options: { hotspot: true }, fields: [
        { name: 'caption', type: 'string', title: 'Didascalia (italiano, facoltativa)', description: 'Es. Morbegno · 2024' },
        { name: 'captionEn', type: 'string', title: 'Didascalia (inglese, facoltativa)' },
      ] }, { type: 'valtellinaText' }] }),
  ],
  preview: { prepare: () => ({ title: 'Pagina Valtellina' }) },
});

const contact = defineType({
  name: 'contact', title: 'Get in touch', type: 'document',
  fields: [
    defineField({ name: 'intro', title: 'Testo introduttivo', type: 'localizedText' }),
    defineField({ name: 'location', title: 'Dove', type: 'localizedText', description: 'Es. Valtellina, Lombardia (a capo) disponibile worldwide' }),
    defineField({ name: 'meVideo', title: 'Video su di te (piccolo, facoltativo)', type: 'file', options: { accept: 'video/mp4,video/webm' },
      description: 'Un mp4 breve, meglio in verticale 4:5 e sotto i 10 MB. Parte da solo, senza audio, in loop. Se lo lasci vuoto non compare.' }),
    defineField({ name: 'collabEmail', title: 'Mail per i progetti', type: 'string' }),
    defineField({ name: 'helloEmail', title: 'Mail per le storie', type: 'string' }),
    defineField({ name: 'instagram', title: 'Link Instagram', type: 'url' }),
    defineField({ name: 'linkedin', title: 'Link LinkedIn', type: 'url' }),
  ],
  preview: { prepare: () => ({ title: 'Get in touch' }) },
});

export const schemaTypes = [
  localizedText, vtText, valtellinaPage, galleryVideo, gallerySequence, archiveLink, project,
  archiveDoc('archiveReportage', 'Archivio Reportage'), archiveDoc('archiveCommercial', 'Archivio Commercial'), home,
  sectionPage('reportagePage', 'Pagina Personali'), sectionPage('commercialPage', 'Pagina Commissionati'), contact,
];
