import { RULES } from '../../lib/calculator';
import { CONFIG } from '../../lib/config';

export default function How() {
  return (
    <>
      <h1>How we decide</h1>
      {['service', 'deployment'].map((kind) => (
        <section className="card" key={kind}>
          <h2>{kind === 'service' ? 'Service model' : 'Deployment model'} rules, first match wins</h2>
          <ol className="list-decimal pl-5">{RULES.filter((r) => r.kind === kind).map((r) => <li key={r.result}>{r.when}: <b>{r.result}</b></li>)}</ol>
        </section>))}
      <section className="card">
        <h2>ABES Cloud parameters (INR)</h2>
        <p className="mb-2">Instances per hour = max(minInstances, ceil(req/s ÷ (capacity × targetUtilisation)))</p>
        <pre className="text-sm overflow-x-auto">{JSON.stringify(CONFIG, null, 2)}</pre>
      </section>
    </>
  );
}
