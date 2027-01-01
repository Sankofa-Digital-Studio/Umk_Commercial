import { useState } from "react";
import { themes, edges, scriptures } from "./study-data.json";

const points = new Map(themes.map(({id}, i) => {
  const angle = 2 * Math.PI * i / themes.length;
  return [id, {x: 150 + 131 * Math.sin(angle), y: 150 - 131 * Math.cos(angle)}];
}));

type Selection = { selected: string; choose: (id: string) => void };

export function Network({ selected, choose }: Partial<Selection>) {
  return <div className="relative mx-auto max-w-72">
    <svg viewBox="0 0 300 300" aria-hidden="true" className="w-full">
      {edges.map(({id,source,target}) => {
        const a = points.get(source)!, b = points.get(target)!;
        const active = source === selected || target === selected;
        return <line key={id} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          stroke={active ? "#ffc557" : "#91b1d2"} opacity={active ? 1 : .22}/>;
      })}
      {themes.map(({id,title}) => {
        const {x,y} = points.get(id)!;
        return <g key={id} onClick={choose && (() => choose(id))} className={choose && "cursor-pointer"}>
          <title>{title}</title>
          <circle cx={x} cy={y} r={id === selected ? 10 : 6} fill={id === selected ? "#ffc557" : "#acd6ec"}/>
          <circle cx={x} cy={y} r="16" fill="transparent"/>
        </g>;
      })}
    </svg>
    <div className="absolute inset-x-[21%] top-1/2 -translate-y-1/2 rounded-xl bg-slate-950 p-2 text-xs text-amber-200">
      {themes.find(t => t.id === selected)?.title}
    </div>
  </div>;
}

export function StudyReader({selected, choose}: Selection) {
  const [texts, setTexts] = useState<Record<string,string>>({});
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const current = themes.find(t => t.id === selected)!;
  const related = edges.filter(e => e.source === selected || e.target === selected);
  const refs = scriptures.filter(s => s.themeId === selected);
  const matches = themes.filter(t => [t.title, t.mainScripture, ...t.motifs,
    ...scriptures.filter(s => s.themeId === t.id).map(s => s.ref), texts[t.id] || ""]
    .some(value => value.toLowerCase().includes(query.trim().toLowerCase())));

  async function load(files: File[]) {
    if (!files.length) return;
    try {
      const batch: Record<string,string> = {};
      for (const file of files) {
        const id = file.name.replace(/\.txt$/i, "");
        if (!/\.txt$/i.test(file.name) || !themes.some(t => t.id === id) || batch[id] ||
            file.size > 2_000_000) throw Error();
        const body = await file.text();
        if (!body.trim() || body.includes("\0")) throw Error();
        batch[id] = body;
      }
      setTexts(old => ({...old, ...batch}));
      choose(Object.keys(batch)[0]);
      setQuery("");
      setNotice("Loaded " + files.length + " transcript(s) for this session.");
    } catch {
      setNotice("Nothing imported. Check theme filenames and use one nonempty text file per theme, up to 2 MB each.");
    }
  }

  return <div className="space-y-3 text-left text-sm mt-3">
    <input type="search" aria-label="Search studies and transcripts" value={query}
      placeholder="Search themes, verses or transcripts" onChange={e => setQuery(e.target.value)}
      className="w-full rounded-lg p-3 bg-slate-800"/>
    <select className="w-full bg-slate-800 p-3 rounded-lg" aria-label="Study theme"
      value={selected} onChange={e => {choose(e.target.value); setQuery("");}}>
      {themes.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
    </select>
    {query.trim() && <div className="max-h-40 overflow-auto">
      {matches.length} results
      {matches.map(t => <button type="button" key={t.id} className="block text-left text-amber-200 py-2"
        onClick={() => {choose(t.id); setQuery("");}}>{t.title}</button>)}
    </div>}
    <Network selected={selected} choose={choose}/>
    <p className="text-center text-xs text-slate-300">{themes.length} themes · {edges.length} connections · Tap a point to explore</p>
    <h3 className="font-serif text-xl text-amber-200">{current.title}</h3>
    <p>{current.start} – {current.end}{current.inferred && " · Inferred theme"}</p>
    <p className="text-amber-300">{current.mainScripture}</p>
    <details><summary>Scripture references ({refs.length})</summary>
      {refs.map(s => <p key={s.id} className="py-1">{s.date} · {s.ref}</p>)}
    </details>
    <section className="rounded-xl bg-slate-900 p-3 space-y-2">
      <h4 className="font-bold">Transcript</h4>
      {texts[selected] ? <article className="select-text whitespace-pre-wrap break-words max-h-80 overflow-auto leading-7" key={selected}>{texts[selected]}</article>
        : <p>No transcript included for this theme.</p>}
      <p className="text-xs text-slate-300">Load local UTF-8 text files by theme ID. For this theme use <code className="select-text break-all">{selected}.txt</code>. Files stay in memory until you leave the player or reload.</p>
      <input className="w-full text-xs" aria-label="Load local transcripts" type="file" multiple accept=".txt"
        onChange={e => {void load(Array.from(e.target.files || [])); e.target.value = "";}}/>
      <p role="status">{notice}</p>
      {Object.keys(texts).length > 0 && <button type="button" className="underline" onClick={() => {
        setTexts({}); setNotice(""); setQuery("");
      }}>Clear transcripts</button>}
    </section>
    <h4 className="font-bold">Related themes ({related.length})</h4>
    {related.map(edge => {
      const other = themes.find(t => t.id === (edge.source === selected ? edge.target : edge.source))!;
      return <button key={edge.id} type="button" className="block w-full text-left border-t border-slate-700 py-2 text-amber-200"
        onClick={event => {choose(other.id); event.currentTarget.closest("dialog")?.scrollTo(0,0);}}>
        {other.title}
        <span className="block text-xs text-slate-300">{[["Verses", edge.sharedVerses], ["Books", edge.sharedBooks], ["Motifs", edge.sharedMotifs]].map(([label, values]) =>
          Array.isArray(values) && values.length ? label + ": " + values.join(", ") : "").filter(Boolean).join(" · ")}</span>
      </button>;
    })}
  </div>;
}
