import {useState} from 'react';

type Item = {
  title: string;
  image: string;
  excerpt?: string;
  category?: string;
  href?: string;
};

type Props = {
  items: Item[];
  variant?: 'portrait'|'natural';
  filters?: string[];
  title?: string;
};

const PAGE_SIZE = 12;
const fallback = (category?:string) => category === 'Reseñas de Libros' ? '/libros/' : '/publicaciones/';

export default function ProgressiveCardGrid({items, variant='natural', filters=[], title}:Props) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [activeFilter, setActiveFilter] = useState('');
  const filteredItems = activeFilter ? items.filter((item) => item.category === activeFilter) : items;
  const shown = filteredItems.slice(0, limit);

  const selectFilter = (filter:string) => {
    setActiveFilter(filter);
    setLimit(PAGE_SIZE);
  };

  const grid = <>
    <div data-pagefind-ignore className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {shown.map((item) => <article className="group" key={item.href ?? item.title}>
        <a href={item.href ?? fallback(item.category)}>
          <div className={`overflow-hidden bg-neutral-100 ${variant === 'portrait' ? 'aspect-[3/4]' : ''}`}>
            <img src={item.image} alt="" loading="lazy" className={`w-full ${variant === 'portrait' ? 'h-full object-contain p-2' : 'h-auto'}`}/>
          </div>
          {variant === 'natural' && <p className="mt-4 text-xs uppercase tracking-wider text-gold">{item.category}</p>}
          <h2 className={`${variant === 'portrait' ? 'mt-3' : 'mt-1'} text-xl leading-snug group-hover:text-gold`}>{item.title}</h2>
          {variant === 'natural' && item.excerpt && <p className="mt-2 text-sm text-neutral-600">{item.excerpt}</p>}
        </a>
      </article>)}
    </div>
    {shown.length < filteredItems.length && <div data-pagefind-ignore className="mt-12 text-center">
      <button type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)} className="rounded-xl bg-ink px-7 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-gold hover:text-black">Mostrar más</button>
    </div>}
  </>;

  if (title) return <>
    <header className="border-b border-black/5 bg-parchment/70">
      <div className="mx-auto max-w-6xl px-5 py-5 md:py-6">
        <div className="mb-2.5 h-0.5 w-8 rounded-full bg-gold"></div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl leading-tight md:text-3xl">{title}</h1>
          {filters.length > 0 && <select data-pagefind-ignore aria-label="Tipo de publicación" value={activeFilter} onChange={(event) => selectFilter(event.target.value)} className="min-h-11 max-w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-gold">
            <option value="">Todas las publicaciones</option>
            {filters.map((filter) => <option key={filter} value={filter}>{filter}</option>)}
          </select>}
        </div>
      </div>
    </header>
    <section className="mx-auto max-w-6xl px-5 py-12 md:py-16">{grid}</section>
  </>;

  return grid;
}
