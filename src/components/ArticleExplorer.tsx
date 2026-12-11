import {useMemo, useState} from 'react';

type ArticleItem = {
  title: string;
  image: string;
  excerpt?: string;
  category: string;
  href: string;
  year?: number;
  tags: string[];
};

const PAGE_SIZE = 12;

export default function ArticleExplorer({items}:{items:ArticleItem[]}) {
  const [year, setYear] = useState('');
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const years = useMemo(() => [...new Set(items.map((item) => item.year).filter((value):value is number => value !== undefined))]
    .sort((a, b) => b - a), [items]);
  const categories = useMemo(() => [...new Set(items.map((item) => item.category))]
    .sort((a, b) => a.localeCompare(b, 'es')), [items]);
  const tags = useMemo(() => [...new Set(items.flatMap((item) => item.tags))]
    .sort((a, b) => a.localeCompare(b, 'es')), [items]);

  const filtered = items.filter((item) =>
    (!year || (year === 'sin-fecha' ? item.year === undefined : String(item.year) === year))
    && (!category || item.category === category)
    && (!tag || item.tags.includes(tag))
  );
  const shown = filtered.slice(0, limit);
  const hasFilters = Boolean(year || category || tag);

  const update = (setter:(value:string)=>void) => (value:string) => {
    setter(value);
    setLimit(PAGE_SIZE);
  };

  return <>
    <div className="mb-10 border-y border-neutral-200 py-6">
      <div className={`grid gap-4 ${categories.length > 1 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        <label className="text-sm font-semibold uppercase tracking-wider text-neutral-700">
          Año
          <select value={year} onChange={(event) => update(setYear)(event.target.value)} className="mt-2 block w-full border border-neutral-300 bg-white px-4 py-3 font-normal normal-case tracking-normal">
            <option value="">Todos los años</option>
            {years.map((value) => <option key={value} value={value}>{value}</option>)}
            {items.some((item) => !item.year) && <option value="sin-fecha">Sin fecha</option>}
          </select>
        </label>
        {categories.length > 1 && <label className="text-sm font-semibold uppercase tracking-wider text-neutral-700">
          Categoría
          <select value={category} onChange={(event) => update(setCategory)(event.target.value)} className="mt-2 block w-full border border-neutral-300 bg-white px-4 py-3 font-normal normal-case tracking-normal">
            <option value="">Todas las categorías</option>
            {categories.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>}
        <label className="text-sm font-semibold uppercase tracking-wider text-neutral-700">
          Etiqueta
          <select value={tag} onChange={(event) => update(setTag)(event.target.value)} className="mt-2 block w-full border border-neutral-300 bg-white px-4 py-3 font-normal normal-case tracking-normal">
            <option value="">Todas las etiquetas</option>
            {tags.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-4 flex min-h-10 flex-wrap items-center justify-between gap-3 text-sm text-neutral-600" aria-live="polite">
        <span>{filtered.length} {filtered.length === 1 ? 'artículo' : 'artículos'}</span>
        {hasFilters && <button type="button" onClick={() => {setYear(''); setCategory(''); setTag(''); setLimit(PAGE_SIZE)}} className="font-semibold uppercase tracking-wider text-gold hover:text-ink">Limpiar filtros</button>}
      </div>
    </div>

    {shown.length ? <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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

    {shown.length < filtered.length && <div className="mt-12 text-center">
      <button type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)} className="border border-gold bg-gold px-7 py-3 text-sm font-semibold uppercase tracking-wider text-black transition hover:bg-transparent">Mostrar más</button>
    </div>}
  </>;
}
