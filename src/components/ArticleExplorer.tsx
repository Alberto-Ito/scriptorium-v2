import {useMemo, useState} from 'react';

type ArticleItem = {
  title: string;
  image: string;
  excerpt?: string;
  category: string;
  href: string;
  year?: number;
};

const PAGE_SIZE = 12;

export default function ArticleExplorer({items}:{items:ArticleItem[]}) {
  const [year, setYear] = useState('');
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const years = useMemo(() => [...new Set(items.map((item) => item.year).filter((value):value is number => value !== undefined))]
    .sort((a, b) => b - a), [items]);
  const categories = useMemo(() => [...new Set(items.map((item) => item.category))]
    .sort((a, b) => a.localeCompare(b, 'es')), [items]);

  const filtered = items.filter((item) =>
    (!year || (year === 'sin-fecha' ? item.year === undefined : String(item.year) === year))
    && (!category || item.category === category)
  );
  const shown = filtered.slice(0, limit);
  const hasFilters = Boolean(year || category);

  const update = (setter:(value:string)=>void) => (value:string) => {
    setter(value);
    setLimit(PAGE_SIZE);
  };

  return <>
    <header className="border-b border-black/5 bg-parchment/70">
      <div className="mx-auto max-w-6xl px-5 py-5 md:py-6">
        <div className="mb-2.5 h-0.5 w-8 rounded-full bg-gold"></div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl leading-tight md:text-3xl">Artículos</h1>
        <div data-pagefind-ignore className="flex max-w-full flex-wrap gap-2">
          <select aria-label="Año" value={year} onChange={(event) => update(setYear)(event.target.value)} className="min-h-11 max-w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-gold">
            <option value="">Todos los años</option>
            {years.map((value) => <option key={value} value={value}>{value}</option>)}
            {items.some((item) => !item.year) && <option value="sin-fecha">Sin fecha</option>}
          </select>
        {categories.length > 1 &&
          <select aria-label="Categoría" value={category} onChange={(event) => update(setCategory)(event.target.value)} className="min-h-11 max-w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-gold">
            <option value="">Todas las categorías</option>
            {categories.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>}
        </div>
      </div>
      </div>
    </header>

    <section className="mx-auto max-w-6xl px-5 py-12 md:py-16">
    <div className="mb-4 md:mb-6">
      <div data-pagefind-ignore className="mt-1 flex items-center justify-between gap-3 text-sm text-neutral-600">
        <span aria-live="polite">{filtered.length} {filtered.length === 1 ? 'artículo' : 'artículos'}</span>
        {hasFilters && <button type="button" onClick={() => {setYear(''); setCategory(''); setLimit(PAGE_SIZE)}} className="min-h-11 px-2 font-semibold text-ink underline underline-offset-4">Limpiar</button>}
      </div>
    </div>

    {shown.length ? <div data-pagefind-ignore className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((item) => <article className="group" key={item.href}>
        <a href={item.href}>
          <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
            <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
          </div>
          <p className="mt-4 text-xs uppercase tracking-wider text-gold">{item.category}{item.year ? ` · ${item.year}` : ''}</p>
          <h2 className="mt-1 text-xl leading-snug group-hover:text-gold">{item.title}</h2>
          {item.excerpt && <p className="mt-2 text-sm text-neutral-600">{item.excerpt}</p>}
        </a>
      </article>)}
    </div> : <p className="py-14 text-center text-lg text-neutral-600">No hay artículos que coincidan con los filtros seleccionados.</p>}

    <div data-pagefind-ignore className="mt-12 flex flex-wrap justify-center gap-3">
      {shown.length < filtered.length && <button type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)} className="rounded-xl bg-ink px-7 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-gold hover:text-black">Mostrar más</button>}
      <a href="/category/articulos/archivo/" className="rounded-xl border border-neutral-300 px-7 py-3 text-sm font-bold uppercase tracking-wider text-neutral-700 transition hover:border-gold hover:text-gold">Ver archivo completo</a>
    </div>
    </section>
  </>;
}
