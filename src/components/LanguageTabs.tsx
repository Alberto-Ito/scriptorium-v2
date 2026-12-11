import { useState } from 'react';

const tabs = [
  {
    label: 'English',
    language: 'en',
    content: (
      <>
        <p><strong>Scriptorium </strong>is an open space for participation and communication dedicated to Medieval Studies by historians, students, teachers, researchers and artists from different academic institutions.</p>
        <p>We invite all of those who want to collaborate by publishing articles, reviews of books, films or TV shows, travel or conference experiences or any other subject that may be of interest regarding the period of study to contact us at <a href="mailto:info@scriptorium.com.ar">info@scriptorium.com.ar</a>.</p>
        <p>We are also available on:<br />Instagram: <a href="http://www.instagram.com/revistascriptorium">@revistascriptorium</a><br />Facebook: <a href="https://www.facebook.com/revistascriptorium/">Revista Scriptorium</a><br />Twiter: <a href="https://twitter.com/ScriptoriumOK">@ScriptoriumOK</a></p>
      </>
    ),
  },
  {
    label: 'Italiano',
    language: 'it',
    content: (
      <>
        <p><strong>Scriptrium </strong>é un spazio aparteo di participazione e diffusione sugli studi della mano di storiografi, studenti, professori, intestigaoried artisti dei fefferenti istituzioni.</p>
        <p>Chi facciamo la risita invitiamo a tutti quelli che vogliano pubblicare articoli, rassegne, commenti di film o serie, esperienze in congressi e viaggi o qualunque tema che possa essere di interesse sul periodo che studiamo si comunicano con noi ad <a href="mailto:info@scriptorium.com.ar">info@scriptorium.com.ar</a>.</p>
        <p>E nelle nostre redi sociali:<br />Instagram: <a href="http://www.instagram.com/revistascriptorium">@revistascriptorium</a><br />Facebook: <a href="https://www.facebook.com/revistascriptorium/">Revista Scriptorium</a><br />Twiter: <a href="https://twitter.com/ScriptoriumOK">@ScriptoriumOK</a></p>
      </>
    ),
  },
  {
    label: 'Português',
    language: 'pt',
    content: (
      <>
        <p><strong>Scriptorium </strong>é um espaço aberto de participação y difusão sobre os estudos medievais pelos historiadores, estudantes, profesores, investigadores e artistas de diferentes instituições.</p>
        <p>Nós convidamos a todos os que queram postar artigos, criticas de livros, filmes ou<br />séries de televisão., experiências nos congressos e viagems ou qualquer outro tema que possa ser de interesse sobre o período de estudo que se comunique à<br /><a href="mailto:info@scriptorium.com.ar">info@scriptorium.com.ar</a>.</p>
        <p>Também estamos disponíveis em:<br />Instagram: <a href="http://www.instagram.com/revistascriptorium">@revistascriptorium</a><br />Facebook: <a href="https://www.facebook.com/revistascriptorium/">Revista Scriptorium</a><br />Twiter: <a href="https://twitter.com/ScriptoriumOK">@ScriptoriumOK</a></p>
      </>
    ),
  },
];

export default function LanguageTabs() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="my-10 border border-neutral-300">
      <div data-pagefind-ignore className="flex flex-wrap border-b border-neutral-300" role="tablist" aria-label="Idiomas">
        {tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            id={`language-tab-${index}`}
            aria-selected={activeTab === index}
            aria-controls={`language-panel-${index}`}
            tabIndex={activeTab === index ? 0 : -1}
            onClick={() => setActiveTab(index)}
            className={`cursor-pointer px-6 py-4 font-semibold transition-colors ${activeTab === index ? 'bg-gold text-white' : 'bg-white text-ink hover:bg-parchment'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tabs.map((tab, index) => (
        <div
          key={tab.label}
          role="tabpanel"
          id={`language-panel-${index}`}
          aria-labelledby={`language-tab-${index}`}
          hidden={activeTab !== index}
          lang={tab.language}
          className="p-6 text-black md:p-8"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
