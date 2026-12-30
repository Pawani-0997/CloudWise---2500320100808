'use client';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ReferenceLine, ResponsiveContainer, CartesianGrid } from 'recharts';

export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const when = (m) => (m ? `from month ${m}` : 'not within 36 months');

export default function Report({ data }) {
  const { recommendation: rec, costs, elasticity: el, breakEven: be, vm } = data;
  return (
    <div className="space-y-4 min-w-0">
      <section className="card border-l-4 !border-l-brass">
        <h2>Recommended: {rec.service} on {rec.deployment} cloud</h2>
        <p>{rec.reason}</p>
      </section>
      <section className="card overflow-x-auto">
        <h2>Monthly cost</h2>
        <p className="text-sm mb-2">IaaS size: {vm.label}, up to {vm.peakInstances} instance(s)</p>
        <table className="w-full text-sm text-right">
          <thead><tr className="border-b">{['Option','Compute','Storage','Transfer','Total'].map((h) => <th key={h} className="p-1 first:text-left">{h}</th>)}</tr></thead>
          <tbody>{costs.map((c) => (
            <tr key={c.name} className="border-b">
              <td className="p-1 text-left">{c.name}</td><td>{inr(c.compute)}</td><td>{inr(c.storage)}</td><td>{inr(c.transfer)}</td>
              <td className="font-semibold">{inr(c.total)}</td>
            </tr>))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>24-hour elasticity</h2>
        <p className="text-sm">Over-provisioning waste: <b>{el.wastePercent.toFixed(1)}%</b>. Elastic scaling saves <b>{inr(el.saved)}</b> per month.</p>
        <p className="text-sm text-red-700 mb-2">SLA breach hours: {el.breachHours.length ? el.breachHours.map((h) => `${h}:00`).join(', ') : 'none'}</p>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={el.hours}>
            <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hour" /><YAxis allowDecimals={false} width={35} /><Tooltip /><Legend />
            {el.breachHours.map((h) => <ReferenceLine key={h} x={h} stroke="#dc2626" strokeDasharray="4 4" />)}
            <Line type="stepAfter" dataKey="needed" name="Needed instances" stroke="#14532d" strokeWidth={2} isAnimationActive={false} />
            <Line type="stepAfter" dataKey="fixedPeak" name="Fixed peak" stroke="#b45309" strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </section>
      <section className="card">
        <h2>36-month break-even</h2>
        <p className="text-sm mb-2">On-premise is cheaper than On-Demand IaaS {when(be.iaasMonth)}, and cheaper than PaaS {when(be.paasMonth)}. Hardware is counted as paid upfront.</p>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={be.points}>
            <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis width={55} tickFormatter={(v) => `${Math.round(v / 1000)}k`} /><Tooltip formatter={inr} /><Legend />
            <Line dataKey="onPrem" name="On-Premise" stroke="#b45309" dot={false} isAnimationActive={false} />
            <Line dataKey="iaas" name="On-Demand IaaS" stroke="#14532d" dot={false} isAnimationActive={false} />
            <Line dataKey="paas" name="PaaS" stroke="#0369a1" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
