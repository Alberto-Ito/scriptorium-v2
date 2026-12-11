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
};

const PAGE_SIZE = 12;
const fallback = (category?:string) => category === 'Reseñas de Libros' ? '/libros/' : '/publicaciones/';

export default function ProgressiveCardGrid({items, variant='natural'}:Props) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const shown = items.slice(0, limit);

  return <>
    <div data-pagefind-ignore className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {shown.map((item) => <article className="group" key={item.href ?? item.title}>
        <a href={item.href ?? fallback(item.category)}>
          <div className={`overflow-hidden bg-neutral-100 ${variant === 'portrait' ? 'aspect-[3/4]' : ''}`}>
            <img src={item.image} alt="" loading="lazy" className={`w-full ${variant === 'portrait' ? 'h-full object-contain p-2' : 'h-auto'}`}/>
          </div>
          {variant === 'natural' && <p className="mt-4 text-xs uppercase tracking-wider text-gold">{item.category}</p>}
          <h2 className={`${variant === 'portrait' ? 'mt-3 text-lg' : 'mt-1 text-xl'} leading-snug group-hover:text-gold`}>{item.title}</h2>
          {variant === 'natural' && item.excerpt && <p className="mt-2 text-sm text-neutral-600">{item.excerpt}</p>}
        </a>
      </article>)}
    </div>
    {shown.length < items.length && <div data-pagefind-ignore className="mt-12 text-center">
      <button type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)} className="rounded-xl bg-ink px-7 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-gold hover:text-black">Mostrar más</button>
    </div>}
  </>;
}
