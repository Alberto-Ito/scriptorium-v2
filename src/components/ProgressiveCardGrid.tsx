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
};

const PAGE_SIZE = 12;
const fallback = (category?:string) => category === 'Reseñas de Libros' ? '/libros/' : '/publicaciones/';

export default function ProgressiveCardGrid({items, variant='natural', filters=[]}:Props) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [activeFilter, setActiveFilter] = useState('');
  const filteredItems = activeFilter ? items.filter((item) => item.category === activeFilter) : items;
  const shown = filteredItems.slice(0, limit);

  const selectFilter = (filter:string) => {
    setActiveFilter(filter);
    setLimit(PAGE_SIZE);
  };

  return <>
    {filters.length > 0 && <div data-pagefind-ignore className="mb-10 flex justify-center md:mb-14">
      <div className="flex max-w-full gap-1 overflow-x-auto border-b border-neutral-200 px-1" role="group" aria-label="Filtrar publicaciones por tipo">
        <button type="button" onClick={() => selectFilter('')} aria-pressed={!activeFilter} className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition md:px-6 md:text-base ${!activeFilter ? 'border-gold text-ink' : 'border-transparent text-neutral-500 hover:text-ink'}`}>Todas</button>
        {filters.map((filter) => <button key={filter} type="button" onClick={() => selectFilter(filter)} aria-pressed={activeFilter === filter} className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition md:px-6 md:text-base ${activeFilter === filter ? 'border-gold text-ink' : 'border-transparent text-neutral-500 hover:text-ink'}`}>{filter}</button>)}
      </div>
    </div>}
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
}
