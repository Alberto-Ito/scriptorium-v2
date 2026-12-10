import { access, copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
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
const imageOutput = resolve(projectRoot, 'public/assets/images');
const pdfOutput = resolve(projectRoot, 'public/assets/pdfs');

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
  npm run migrate:publications -- scriptorium43
  npm run migrate:publications -- scriptorium43 scriptorium42
  npm run migrate:publications -- --stdout scriptorium43
  npm run migrate:publications -- --force scriptorium43
  npm run migrate:publications -- --all --force

Opciones:
  --all      convierte las 39 entradas de la categoría Publicaciones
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

function featuredImage(post: WordPressPost): string | undefined {
  const legacyPath = legacyFeaturedMedia[post.featured_media];
  if (legacyPath) return new URL(legacyPath, 'https://scriptorium.com.ar').href;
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

async function localImage(sourceUrl: string | undefined): Promise<string> {
  if (!sourceUrl) return '/assets/images/musicos_medievales.png';

  const url = new URL(sourceUrl);
  const source = join(defaultMirror, decodeURIComponent(url.pathname));
  const filename = basename(decodeURIComponent(url.pathname));
  const destination = join(imageOutput, filename);

  if (flags.has('--stdout')) return `/assets/images/${filename}`;

  await mkdir(imageOutput, { recursive: true });
  try {
    await access(destination);
    return `/assets/images/${filename}`;
  } catch {
    // La imagen todavía no existe en el proyecto.
  }
  try {
    await copyFile(source, destination);
  } catch (error) {
    throw new Error(`No se pudo copiar la imagen ${source}: ${String(error)}`);
  }
  return `/assets/images/${filename}`;
}

async function localPdf(sourceUrl: string | undefined): Promise<string | undefined> {
  if (!sourceUrl) return undefined;

  const url = new URL(sourceUrl);
  const source = join(defaultMirror, decodeURIComponent(url.pathname));
  const filename = basename(decodeURIComponent(url.pathname));
  const destination = join(pdfOutput, filename);

  if (flags.has('--stdout')) return `/assets/pdfs/${filename}`;

  await mkdir(pdfOutput, { recursive: true });
  try {
    await access(destination);
  } catch {
    try {
      await copyFile(source, destination);
    } catch {
      console.warn(`Advertencia: el PDF no está en el mirror; se conserva su URL original: ${sourceUrl}`);
      return sourceUrl;
    }
  }
  return `/assets/pdfs/${filename}`;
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
  const image = await localImage(featuredImage(post));
  const flipbook = decodeFlipbook(post.content.rendered) || decodeFlipbook(pageHtml);
  const pdfUrl = await localPdf(flipbook.guid);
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

if (flags.has('--all')) slugs = await publicationSlugs();

for (const slug of slugs) {
  try {
    await convert(slug);
  } catch (error) {
    console.error(`Error al convertir ${slug}: ${String(error)}`);
    process.exitCode = 1;
  }
}
