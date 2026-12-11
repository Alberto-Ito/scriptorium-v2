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
    <div data-pagefind-ignore className="mb-8 flex flex-wrap items-end gap-4 border-y border-neutral-200 py-4">
      <div className={`grid min-w-64 flex-1 gap-4 ${categories.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
          Año
          <select value={year} onChange={(event) => update(setYear)(event.target.value)} className="mt-1.5 block w-full border border-neutral-300 bg-white px-4 py-2.5 text-sm font-normal normal-case tracking-normal">
            <option value="">Todos los años</option>
            {years.map((value) => <option key={value} value={value}>{value}</option>)}
            {items.some((item) => !item.year) && <option value="sin-fecha">Sin fecha</option>}
          </select>
        </label>
        {categories.length > 1 && <label className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
          Categoría
          <select value={category} onChange={(event) => update(setCategory)(event.target.value)} className="mt-1.5 block w-full border border-neutral-300 bg-white px-4 py-2.5 text-sm font-normal normal-case tracking-normal">
            <option value="">Todas las categorías</option>
            {categories.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>}
      </div>
      <div className="flex min-h-10 items-center gap-4 text-sm text-neutral-600" aria-live="polite">
        <span>{filtered.length} {filtered.length === 1 ? 'artículo' : 'artículos'}</span>
        {hasFilters && <button type="button" onClick={() => {setYear(''); setCategory(''); setLimit(PAGE_SIZE)}} className="font-semibold uppercase tracking-wider text-gold hover:text-ink">Limpiar</button>}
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
  </>;
}
