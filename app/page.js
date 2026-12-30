'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Calculator, Save, Printer } from 'lucide-react';
import Report from '../components/Report';
import { CONFIG, TEMPLATES } from '../lib/config';

export default function Home() {
  const [f, setF] = useState({ title: 'College ERP', users: 800, storageGb: 100, dataOutGb: 200, vmSize: 'auto',
    osControl: false, dataOnCampus: false, shared: false, hourlyRps: TEMPLATES['College ERP'] });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setData(null); setLink(''); setError(''); };

  async function send(url) {
    setBusy(true); setError('');
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      if (json.url) setLink(json.url); else setData(json);
    } catch (e) { setError(e.message || 'Request failed. Try again.'); }
    setBusy(false);
  }

  return (
    <>
      <h1>{data ? data.input.title : 'Choose a cloud plan you can defend'}</h1>
      <section className="card no-print space-y-3">
        <div className="flex flex-wrap gap-2">
          {Object.keys(TEMPLATES).map((t) => (
            <button key={t} className="btn-alt" onClick={() => { set('hourlyRps', TEMPLATES[t]); set('title', t); }}>{t}</button>))}
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {[['title','Scenario title','text'],['users','Users','number'],['storageGb','Storage (GB)','number'],['dataOutGb','Data out per month (GB)','number']].map(([k, label, type]) => (
            <label key={k}>{label}<input className="field" type={type} min="0" value={f[k]} onChange={(e) => set(k, e.target.value)} /></label>))}
          <label>IaaS VM size
            <select className="field" value={f.vmSize} onChange={(e) => set('vmSize', e.target.value)}>
              <option value="auto">Auto (cheapest)</option>
              {Object.entries(CONFIG.vm).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-4">
          {[['osControl','OS-level control needed'],['dataOnCampus','Data must stay on campus'],['shared','Shared with other colleges']].map(([k, label]) => (
            <label key={k} className="flex gap-2"><input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)} />{label}</label>))}
        </div>
        <fieldset>
          <legend className="font-medium">Requests per second, by hour</legend>
          <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-2">
            {f.hourlyRps.map((v, h) => (
              <label key={h} className="text-xs">{h}:00
                <input className="field" type="number" min="0" value={v} onChange={(e) => set('hourlyRps', f.hourlyRps.map((x, i) => (i === h ? e.target.value : x)))} />
              </label>))}
          </div>
        </fieldset>
        <button className="btn inline-flex gap-2" disabled={busy} onClick={() => send('/api/estimate')}><Calculator size={20} />Calculate estimate</button>
      </section>
      {error && <p role="alert" className="card !border-red-600 text-red-700">{error}</p>}
      {data && (
        <>
          <div className="no-print flex flex-wrap gap-3 items-center">
            <button className="btn inline-flex gap-2" disabled={busy} onClick={() => send('/api/scenarios')}><Save size={20} />Save scenario</button>
            <button className="btn-alt inline-flex gap-2" onClick={() => window.print()}><Printer size={20} />Export report as PDF</button>
            {link && <Link href={link} className="text-brass underline">Saved. Open {link}</Link>}
          </div>
          <Report data={data} />
        </>
      )}
    </>
  );
}
