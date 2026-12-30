'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Report from '../../../components/Report';

export default function Scenario() {
  const { id } = useParams();
  const [s, setS] = useState(null);
  useEffect(() => {
    fetch(`/api/scenarios/${id}`).then((r) => r.json()).then(setS).catch(() => setS({ error: 'Could not load this scenario.' }));
  }, [id]);
  if (!s) return <p>Loading scenario…</p>;
  if (s.error) return <p role="alert" className="text-red-700">{s.error}</p>;
  const i = s.input_json;
  return (
    <>
      <h1>{s.title}</h1>
      <p className="text-sm">{i.users} users, {i.storageGb} GB storage, {i.dataOutGb} GB out. OS control: {i.osControl ? 'yes' : 'no'}. On campus: {i.dataOnCampus ? 'yes' : 'no'}.</p>
      <button className="btn no-print" onClick={() => window.print()}>Export report as PDF</button>
      <Report data={s.result_json} />
    </>
  );
}
