'use client';
import { useEffect, useState } from 'react';
import Report from '../../components/Report';

const load = async (url) => {
  const r = await fetch(url);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error);
  return j;
};

function Side({ list, label }) {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const [id, setId] = useState('');
  useEffect(() => {
    let live = true;
    setS(null); setError('');
    if (id) load(`/api/scenarios/${id}`).then((j) => live && setS(j)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [id]);
  return (
    <div className="space-y-3 min-w-0">
      <label>{label}
        <select className="field" value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Select a scenario</option>
          {list.map((x) => <option key={x.id} value={x.id}>#{x.id} {x.title}</option>)}
        </select>
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {s && <Report data={s.result_json} />}
    </div>
  );
}

export default function Compare() {
  const [list, setList] = useState([]);
  const [note, setNote] = useState('Loading saved scenarios…');
  useEffect(() => {
    load('/api/scenarios').then((j) => { setList(j); setNote(j.length ? '' : 'No saved scenarios yet. Save one from the main page.'); })
      .catch((e) => setNote(e.message));
  }, []);
  return (
    <>
      <h1>Compare scenarios</h1>
      {note && <p>{note}</p>}
      <div className="grid md:grid-cols-2 gap-4"><Side list={list} label="First scenario" /><Side list={list} label="Second scenario" /></div>
    </>
  );
}
