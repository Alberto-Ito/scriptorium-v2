import type {CollectionEntry} from 'astro:content';
import type {Card} from '../data/content';

type EditorialEntry = CollectionEntry<'articulos'>|CollectionEntry<'publicaciones'>|CollectionEntry<'resenas'>|CollectionEntry<'peliculas'>;
const basePath={articulos:'/articulos/',publicaciones:'/publicaciones/',resenas:'/libros/',peliculas:'/'} as const;

export const byDate=<T extends EditorialEntry>(entries:T[])=>entries.filter(e=>!e.data.draft&&!e.data.legacyPage).sort((a,b)=>(b.data.date?.valueOf()??b.data.order)-(a.data.date?.valueOf()??a.data.order));
export const toCard=(entry:EditorialEntry):Card=>({
  title:entry.data.title,
  image:entry.data.image,
  excerpt:entry.collection==='publicaciones'?undefined:entry.data.description,
  category:entry.data.category,
  href:`${basePath[entry.collection]}${entry.id}/`,
});
