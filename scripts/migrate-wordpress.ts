import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import TurndownService from 'turndown';

type WordPressText = { rendered: string };
type WordPressPost = {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: WordPressText;
  excerpt: WordPressText;
  content: WordPressText;
  categories: number[];
  tags: number[];
  featured_media: number;
};

type FlipbookData = {
  guid?: string;
  pdf_pages?: string;
};

const projectRoot = resolve(import.meta.dirname, '..');
const defaultMirror = resolve(projectRoot, '../original/site-mirror/scriptorium.com.ar');
const defaultOutput = resolve(projectRoot, 'src/content/publicaciones');
const siteOrigin = 'https://scriptorium.com.ar';
const fallbackImage = `${siteOrigin}/wp-content/uploads/2016/10/musicos_medievales.png`;
const articlesOutput = resolve(projectRoot, 'src/content/articulos');
const moviesOutput = resolve(projectRoot, 'src/content/peliculas');
const booksOutput = resolve(projectRoot, 'src/content/resenas');
const ARTICLES_CATEGORY = 10;
const BOOKS_CATEGORY = 9;
const MOVIES_CATEGORY = 44;
const ARTICLE_SUBCATEGORIES = [6, 9, MOVIES_CATEGORY];

// Archivos creados antes de la migración: se conserva su nombre (y por lo tanto su URL).
const existingArticleFiles: Record<string, string> = {
  'emblemas-asturianos-para-la-propaganda-episcopal-la-cruz-de-la-victoria-y-la-cruz-de-los-angeles': 'emblemas-asturianos',
  'las-figuras-femeninas-en-el-waltharius-un-abordaje-sensorial-posible': 'figuras-femeninas-waltharius',
  'la-iconografia-de-la-genealogia-de-jesus-en-la-catedral-de-notre-dame-de-chartres': 'genealogia-de-jesus-chartres',
  'una-no-tan-obediente-hija-isabel-de-castilla-frente-a-enrique-iv-de-castilla-1469': 'isabel-de-castilla',
  'la-edad-media-en-capitulos-panorama-introductorio-a-los-estudios-medievales': 'la-edad-media-en-capitulos',
  'la-mujer-india-en-la-edad-media-de-casa-al-reino': 'la-mujer-india',
  'mujeres-silenciadas-de-la-edad-media-trotula-de-salerno-y-las-mulieres-salernitanae': 'mujeres-silenciadas',
  'necromancia-el-deseo-de-la-comunicacion-con-los-muertos-durante-la-plena-edad-media': 'necromancia',
  'si-no-puedo-guardar-una-dama-dificilmente-podria-llevar-la-corona-la-construccion-de-las-femeninidades-y-masculinidades-en-el-roman-de-flamenca-a-traves-del-matrimonio': 'roman-de-flamenca',
};

// Reseñas creadas antes de la migración: se conserva su nombre y su URL pública.
const existingBookFiles: Record<string, string> = {
  'entre-el-cielo-y-la-tierra-el-papel-de-los-eclesiasticos-en-los-circulos-de-poder-en-los-reinos-ibericos-1369-1504': 'entre-el-cielo-y-la-tierra',
  'espejo-sin-heroes-personajes-marginales-en-la-literatura-medieval': 'espejo-sin-heroes',
  'heroes-medievales-en-espejo-personajes-historicos-y-literarios-de-la-edad-media': 'heroes-medievales-en-espejo',
  'la-ciudad-y-la-fiesta-cultura-de-la-representacion-en-la-sociedad-medieval-siglos-xiii-xv': 'la-ciudad-y-la-fiesta',
  'los-intelectuales-en-la-edad-media-de-jacques-le-goff': 'los-intelectuales-en-la-edad-media',
  'los-reyes-taumaturgos-de-marc-bloch': 'los-reyes-taumaturgos',
  'medicina-antigua-de-homero-a-la-peste-negra': 'medicina-antigua',
};

// El mirror no contiene los endpoints /wp/v2/media de estas entradas antiguas.
// La relación se conserva por el ID featured_media original de WordPress.
const legacyFeaturedMedia: Record<number, string> = {
  275: '/wp-content/uploads/2016/10/scriptorium_009.jpg',
  274: '/wp-content/uploads/2016/12/scriptorium_010.jpg',
  269: '/wp-content/uploads/2017/05/scriptorium_011.jpg',
  266: '/wp-content/uploads/2017/07/scriptorium_012.jpg',
  264: '/wp-content/uploads/2017/10/scriptorium_013.jpg',
  204: '/wp-content/uploads/2017/12/scriptorium_14.jpg',
  335: '/wp-content/uploads/2018/07/scriptorium_015.jpg',
  370: '/wp-content/uploads/2018/09/scriptorium_016.jpg',
  556: '/wp-content/uploads/2018/12/tapa_n17.jpg',
  555: '/wp-content/uploads/2018/12/tapa_n18.jpg',
  659: '/wp-content/uploads/2019/06/scriptorium_019.jpg',
  789: '/wp-content/uploads/2019/09/scriptorium_020.jpg',
  1375: '/wp-content/uploads/2019/11/scriptorium_021.jpg',
  1999: '/wp-content/uploads/2020/09/scriptorium_023-scaled.jpg',
};

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith('--')));
let slugs = args.filter((arg) => !arg.startsWith('--'));

if ((slugs.length === 0 && !flags.has('--all')) || flags.has('--help')) {
  console.log(`Uso:
  npm run migrate:articles -- <slug de WordPress> [...]
  npm run migrate:articles -- --all [--force]
  npm run migrate:books -- <slug de WordPress> [...]
  npm run migrate:books -- --all [--force]
  npm run migrate:peliculas -- <slug de WordPress> [...]
  npm run migrate:peliculas -- --all [--force]
  npm run migrate:publications -- scriptorium43
  npm run migrate:publications -- scriptorium43 scriptorium42
  npm run migrate:publications -- --stdout scriptorium43
  npm run migrate:publications -- --force scriptorium43
  npm run migrate:publications -- --all --force

Opciones:
  --all      convierte todas las entradas de la categoría elegida
  --articles convierte artículos en lugar de publicaciones
  --books    convierte reseñas de libros
  --movies   convierte reseñas de películas y series
  --force    sobrescribe Markdown existentes
  --stdout   imprime el resultado y no escribe archivos
  --help     muestra esta ayuda`);
  process.exit(slugs.length === 0 && !flags.has('--all') && !flags.has('--help') ? 1 : 0);
}

const turndown = new TurndownService({
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
  headingStyle: 'atx',
  strongDelimiter: '**',
});

turndown.addRule('removeWordPressScripts', {
  filter: ['script', 'style', 'noscript'],
  replacement: () => '',
});

function markdownFromHtml(html: string): string {
  return turndown
    .turndown(html)
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function yamlString(value: string): string {
  return JSON.stringify(value.replace(/\s+/g, ' ').trim());
}

function findPostId(html: string, slug: string): number {
  const match = html.match(/wp-json\/wp\/v2\/posts\/(\d+)/);
  if (!match) throw new Error(`No se encontró el ID de WordPress para ${slug}`);
  return Number(match[1]);
}

function findFirstImage(html: string): string | undefined {
  return html.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
}

function originalImageUrl(url: string): string {
  return url.replace(/-900x506(?=\.[^.]+$)/, '');
}

function featuredImage(post: WordPressPost): string | undefined {
  const legacyPath = legacyFeaturedMedia[post.featured_media];
  if (legacyPath) return new URL(legacyPath, siteOrigin).href;
  return findFirstImage(post.content.rendered);
}

function publicationNumber(title: string): number | undefined {
  const match = title.match(/\bn\s*([0-9]+)\b/i);
  return match ? Number(match[1]) : undefined;
}

function publicationYear(post: WordPressPost, title: string): number {
  const match = title.match(/\b(20\d{2})\b/);
  return match ? Number(match[1]) : Number(post.date.slice(0, 4));
}

function decodeFlipbook(html: string): FlipbookData {
  const payload = html.match(/FB3D_CLIENT_DATA\.push\(['"]([^'"]+)['"]\)/)?.[1];
  if (!payload) return {};

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf8')) as {
      posts?: Record<string, { data?: FlipbookData }>;
    };
    return Object.values(decoded.posts ?? {})[0]?.data ?? {};
  } catch {
    return {};
  }
}

function editorialBody(html: string): string {
  const withoutBlocks = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<div\b[^>]*class=["'][^"']*_3d-flip-book[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<a\b[^>]*>[\s\S]*?Descargar número[\s\S]*?<\/a>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  const firstHeading = withoutBlocks.search(/<h[1-6]\b/i);
  const relevant = firstHeading >= 0 ? withoutBlocks.slice(firstHeading) : withoutBlocks;

  return markdownFromHtml(relevant)
    .replace(/^(\s*)- {2,}/gm, '$1- ')
    .trim();
}

async function taxonomyNames(ids: number[], type: 'categories' | 'tags'): Promise<string[]> {
  const names: string[] = [];
  for (const id of ids) {
    try {
      const raw = await readFile(join(defaultMirror, 'wp-json/wp/v2', type, String(id)), 'utf8');
      const item = JSON.parse(raw) as { name?: string };
      if (item.name) names.push(markdownFromHtml(item.name));
    } catch {
      console.warn(`Advertencia: no se encontró ${type}/${id}`);
    }
  }
  return names;
}

function isSiteUrl(url: URL): boolean {
  return url.hostname.replace(/^www\./, '') === 'scriptorium.com.ar';
}

// Los medios no se copian al repositorio: se referencian en wp-content/uploads del sitio.
async function uploadUrl(sourceUrl: string): Promise<string> {
  const url = new URL(sourceUrl, siteOrigin);
  if (!isSiteUrl(url)) return sourceUrl;

  try {
    await access(join(defaultMirror, decodeURIComponent(url.pathname)));
  } catch {
    console.warn(`Advertencia: el archivo no está en el mirror: ${sourceUrl}`);
  }
  return `${siteOrigin}${url.pathname.replace(/[()']/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)}`;
}

async function publicationSlugs(): Promise<string[]> {
  const directory = join(defaultMirror, 'wp-json/wp/v2/posts');
  const posts: WordPressPost[] = [];

  for (const filename of await readdir(directory)) {
    try {
      const post = JSON.parse(await readFile(join(directory, filename), 'utf8')) as WordPressPost;
      if (post.categories.some((category) => [5, 26, 27].includes(category))) posts.push(post);
    } catch {
      // El mirror también contiene respuestas auxiliares que no son entradas.
    }
  }

  return posts.sort((a, b) => a.date.localeCompare(b.date)).map((post) => post.slug);
}

async function convert(slug: string): Promise<void> {
  const pagePath = join(defaultMirror, slug, 'index.html');
  const pageHtml = await readFile(pagePath, 'utf8');
  const postId = findPostId(pageHtml, slug);
  const postPath = join(defaultMirror, 'wp-json/wp/v2/posts', String(postId));
  const post = JSON.parse(await readFile(postPath, 'utf8')) as WordPressPost;

  const title = markdownFromHtml(post.title.rendered);
  const description = markdownFromHtml(post.excerpt.rendered);
  const number = publicationNumber(title);
  const year = publicationYear(post, title);
  const categoryNames = await taxonomyNames(post.categories, 'categories');
  const tags = await taxonomyNames(post.tags, 'tags');
  const category = categoryNames.find((name) => name !== 'Publicaciones') ?? 'Publicaciones';
  const cover = featuredImage(post);
  const image = cover ? await uploadUrl(cover) : fallbackImage;
  const flipbook = decodeFlipbook(post.content.rendered) || decodeFlipbook(pageHtml);
  const pdfUrl = flipbook.guid ? await uploadUrl(flipbook.guid) : undefined;
  const outputName = number ? `scriptorium-${number}.md` : `${post.slug}.md`;
  const outputPath = join(defaultOutput, outputName);

  const frontmatter = [
    '---',
    `title: ${yamlString(title)}`,
    description ? `description: ${yamlString(description)}` : undefined,
    `image: ${yamlString(image)}`,
    `imageAlt: ${yamlString(`Portada de ${title}`)}`,
    `date: ${yamlString(post.date)}`,
    `year: ${year}`,
    `order: ${number ?? 0}`,
    `category: ${yamlString(category)}`,
    `sourceUrl: ${yamlString(post.link)}`,
    pdfUrl ? `pdfUrl: ${yamlString(pdfUrl)}` : undefined,
    flipbook.pdf_pages ? `pages: ${Number(flipbook.pdf_pages)}` : undefined,
    tags.length ? `tags: ${JSON.stringify(tags)}` : undefined,
    '---',
  ].filter(Boolean);

  const markdown = `${frontmatter.join('\n')}\n\n${editorialBody(post.content.rendered)}\n`;

  if (flags.has('--stdout')) {
    console.log(markdown);
    return;
  }

  await mkdir(dirname(outputPath), { recursive: true });
  if (!flags.has('--force')) {
    try {
      await readFile(outputPath);
      console.warn(`Omitido: ${outputName} ya existe. Usa --force para reemplazarlo.`);
      return;
    } catch {
      // El archivo no existe y puede crearse.
    }
  }

  await writeFile(outputPath, markdown, 'utf8');
  console.log(`Creado: ${outputPath}`);
}

type Thumbnail = { url: string; alt: string };
type ArticleContext = {
  posts: WordPressPost[];
  files: Map<string, string>;
  thumbnails: Map<number, Thumbnail>;
};
type EditorialTarget = {
  output: string;
  category: string;
  basePath: string;
};

const articleTurndown = new TurndownService({
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
  headingStyle: 'atx',
  strongDelimiter: '**',
});
articleTurndown.remove(['script', 'style', 'noscript']);
articleTurndown.keep(['sup', 'sub', 'table', 'iframe']);
// Las notas al pie usan anclas internas: Markdown perdería los id.
articleTurndown.addRule('anchors', {
  filter: (node) => node.nodeName === 'A' && (
    Boolean(node.getAttribute('id') || node.getAttribute('name')) || Boolean(node.getAttribute('href')?.startsWith('#'))
  ),
  replacement: (_content, node) => (node as HTMLElement).outerHTML,
});
// El bloque de notas de WordPress se deja como HTML para no perder los id de cada nota.
articleTurndown.addRule('footnotes', {
  filter: (node) => node.nodeName === 'OL' && Boolean(node.getAttribute('class')?.includes('wp-block-footnotes')),
  replacement: (_content, node) => `\n\n${(node as HTMLElement).outerHTML.replace(/\s*\n\s*/g, ' ')}\n\n`,
});
articleTurndown.addRule('captions', {
  filter: 'figcaption',
  replacement: (content) => (content.trim() ? `\n\n*${content.trim()}*\n\n` : ''),
});

function plainText(html: string): string {
  return markdownFromHtml(html.replace(/<(br|\/p)\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, ''))
    .replace(/\\([\\`*_{}\[\]()#+\-.!>~|=])/g, '$1')
    .replace(/\[\*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(' ', length)).replace(/[\s,;:.]+$/, '')}…`;
}

// Muchas entradas perdieron en WordPress los id de las notas al pie; se reponen a partir del enlace.
function restoreFootnoteIds(html: string): string {
  const ids = new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map((match) => match[1]));
  return html.replace(/<a\b[^>]*\shref="#_(ftn|edn)(ref)?(\d+)"[^>]*>/gi, (tag, kind, ref, number) => {
    const id = `_${kind}${ref ? '' : 'ref'}${number}`;
    if (ids.has(id) || /\s(?:id|name)=/.test(tag)) return tag;
    ids.add(id);
    return tag.replace(/^<a/i, `<a id="${id}"`);
  });
}

async function readIfExists(path: string): Promise<Buffer | undefined> {
  try {
    return await readFile(path);
  } catch {
    return undefined;
  }
}

async function articleBody(post: WordPressPost, context: ArticleContext, basePath: string): Promise<{ body: string; firstImage?: string }> {
  let html = post.content.rendered
    // WordPress usa secuencias de &nbsp; para sangrar párrafos. En Markdown,
    // cuatro espacios al inicio convierten el texto en un bloque de código.
    .replace(/(<p\b[^>]*>)(?:(?:&nbsp;|&#160;|\u00a0|[ \t\r\n])+)/gi, '$1')
    // Un enlace a la versión ampliada de la imagen no aporta: se conserva solo la imagen.
    .replace(/<a\b[^>]*href=["'][^"']*\/wp-content\/uploads\/[^"']*\.(?:jpe?g|png|gif|webp)["'][^>]*>(\s*<img\b[^>]*>\s*)<\/a>/gi, '$1')
    .replaceAll(`href="${post.link}#`, 'href="#');
  html = restoreFootnoteIds(html);

  let firstImage: string | undefined;
  for (const [, src] of [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)]) {
    const local = await uploadUrl(src);
    firstImage ??= local;
    html = html.replaceAll(`src="${src}"`, `src="${local}"`);
  }

  html = html.replace(/href="https?:\/\/(?:www\.)?scriptorium\.com\.ar\/([a-z0-9%_-]+)\/?"/gi, (match, slug) => {
    const file = context.files.get(slug);
    return file ? `href="${basePath}${file}/"` : match;
  });

  return { body: articleTurndown.turndown(html).replace(/ /g, ' ').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim(), firstImage };
}

// Las páginas de listado son la única fuente de la imagen destacada en el mirror.
async function listingThumbnails(directory: string, thumbnails: Map<number, Thumbnail>): Promise<void> {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await listingThumbnails(path, thumbnails);
    if (!entry.name.endsWith('.html')) continue;
    for (const block of (await readFile(path, 'utf8')).split('<article ').slice(1)) {
      const card = block.split('</article>')[0];
      const id = card.match(/class="post-(\d+) /)?.[1];
      const image = card.match(/<img\b[^>]*aux-featured-image[^>]*>/)?.[0];
      const src = image?.match(/\ssrc="([^"]+)"/)?.[1];
      if (!id || !image || !src) continue;
      const url = src.replace(/^(\.\.\/)+/, '/');
      thumbnails.set(Number(id), { url, alt: image.match(/\salt="([^"]*)"/)?.[1] ?? '' });
    }
  }
}

async function articleContext(categoryId: number, existingFiles: Record<string, string> = {}): Promise<ArticleContext> {
  const directory = join(defaultMirror, 'wp-json/wp/v2/posts');
  const posts: WordPressPost[] = [];
  for (const filename of await readdir(directory)) {
    try {
      const post = JSON.parse(await readFile(join(directory, filename), 'utf8')) as WordPressPost;
      const isRequestedCategory = post.categories?.includes(categoryId);
      const isArticleSubcategory = categoryId === ARTICLES_CATEGORY
        && post.categories.some((category) => ARTICLE_SUBCATEGORIES.includes(category));
      if (isRequestedCategory && !isArticleSubcategory) posts.push(post);
    } catch {
      // El mirror también contiene respuestas auxiliares que no son entradas.
    }
  }
  posts.sort((a, b) => a.date.localeCompare(b.date));

  const files = new Map(posts.map((post) => [
    post.slug,
    existingFiles[post.slug] ?? decodeURIComponent(post.slug).replace(/[^a-z0-9]+/gi, '-').toLowerCase(),
  ]));
  const thumbnails = new Map<number, Thumbnail>();
  await listingThumbnails(join(defaultMirror, 'category'), thumbnails);
  return { posts, files, thumbnails };
}

async function convertArticle(slug: string, context: ArticleContext, target: EditorialTarget): Promise<void> {
  const post = context.posts.find((item) => item.slug === slug || context.files.get(item.slug) === slug);
  if (!post) throw new Error(`No hay un artículo con el slug ${slug}`);

  const outputName = `${context.files.get(post.slug)}.md`;
  const outputPath = join(target.output, outputName);
  const current = (await readIfExists(outputPath))?.toString('utf8');
  if (current && !flags.has('--force') && !flags.has('--stdout')) {
    console.warn(`Omitido: ${outputName} ya existe. Usa --force para reemplazarlo.`);
    return;
  }
  // Campos editoriales que no existen en WordPress: se conservan al reemplazar.
  const kept = (key: string): string | undefined => current?.match(new RegExp(`^${key}: (.*)$`, 'm'))?.[1];

  const title = plainText(post.title.rendered);
  const description = truncate(plainText(post.excerpt.rendered), 200);
  const tags = await taxonomyNames(post.tags, 'tags');
  const { body, firstImage } = await articleBody(post, context, target.basePath);
  const featuredThumbnail = context.thumbnails.get(post.id);
  const keptImage = kept('image')?.replace(/^"|"$/g, '');
  const thumbnailImage = featuredThumbnail
    ? await uploadUrl(featuredThumbnail.url)
    : firstImage ?? keptImage ?? fallbackImage;
  const image = ['Reseñas de Películas', 'Reseñas de Libros'].includes(target.category)
    ? originalImageUrl(thumbnailImage)
    : thumbnailImage;
  const author = kept('author');
  const legacyPage = kept('legacyPage');

  const frontmatter = [
    '---',
    `title: ${yamlString(title)}`,
    description ? `description: ${yamlString(description)}` : undefined,
    `image: ${yamlString(image)}`,
    `imageAlt: ${yamlString(plainText(featuredThumbnail?.alt ?? '') || `Imagen de ${title}`)}`,
    `date: ${yamlString(post.date)}`,
    `year: ${post.date.slice(0, 4)}`,
    `order: ${kept('order') ?? 0}`,
    `category: ${yamlString(target.category)}`,
    author ? `author: ${author}` : undefined,
    `sourceUrl: ${yamlString(post.link)}`,
    tags.length ? `tags: ${JSON.stringify(tags)}` : undefined,
    kept('featured') ? `featured: ${kept('featured')}` : undefined,
    kept('draft') ? `draft: ${kept('draft')}` : undefined,
    legacyPage ? `legacyPage: ${legacyPage}` : undefined,
    '---',
  ].filter(Boolean);
  const markdown = `${frontmatter.join('\n')}\n\n${body}\n`;

  if (flags.has('--stdout')) {
    console.log(markdown);
    return;
  }
  await mkdir(target.output, { recursive: true });
  await writeFile(outputPath, markdown, 'utf8');
  console.log(`Creado: ${outputPath}`);
}

const target: EditorialTarget | undefined = flags.has('--movies')
  ? { output: moviesOutput, category: 'Reseñas de Películas', basePath: '/' }
  : flags.has('--books')
    ? { output: booksOutput, category: 'Reseñas de Libros', basePath: '/libros/' }
  : flags.has('--articles')
    ? { output: articlesOutput, category: 'Artículos', basePath: '/articulos/' }
    : undefined;
const context = target
  ? await articleContext(
    flags.has('--movies') ? MOVIES_CATEGORY : flags.has('--books') ? BOOKS_CATEGORY : ARTICLES_CATEGORY,
    flags.has('--articles') ? existingArticleFiles : flags.has('--books') ? existingBookFiles : {},
  )
  : undefined;
if (flags.has('--all')) slugs = context ? context.posts.map((post) => post.slug) : await publicationSlugs();

for (const slug of slugs) {
  try {
    await (context && target ? convertArticle(slug, context, target) : convert(slug));
  } catch (error) {
    console.error(`Error al convertir ${slug}: ${String(error)}`);
    process.exitCode = 1;
  }
}
