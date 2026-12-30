import { CONFIG as C } from './config';

export const instancesFor = (rps, capacity) =>
  Math.max(C.minInstances, Math.ceil(rps / (capacity * C.targetUtilisation)));

// Rules are checked in order; the first match of each kind wins.
export const RULES = [
  { kind: 'service', result: 'IaaS', when: 'OS-level control is needed', test: (x) => x.osControl,
    why: () => 'you need OS-level control, which only IaaS gives you' },
  { kind: 'service', result: 'SaaS', when: `No OS control, data may leave campus, at least ${C.saasMinUsers} users and peak at most ${C.saasMaxPeakRps} req/s`,
    test: (x) => !x.dataOnCampus && x.users >= C.saasMinUsers && x.peak <= C.saasMaxPeakRps,
    why: (x) => `${x.users} users with a low peak of ${x.peak} req/s and no OS control suits a ready-made subscription` },
  { kind: 'service', result: 'PaaS', when: 'Otherwise', test: () => true,
    why: (x) => `no OS control is needed, so a managed platform can scale for your ${x.peak} req/s peak` },
  { kind: 'deployment', result: 'Hybrid', when: 'Data must stay on campus and peak is at least twice the daily average',
    test: (x) => x.dataOnCampus && x.peak >= 2 * x.average,
    why: (x) => `data stays on campus while bursts (peak ${x.peak}, average ${Math.round(x.average)} req/s) can use public cloud without moving stored data` },
  { kind: 'deployment', result: 'Private', when: 'Data must stay on campus and traffic is steady', test: (x) => x.dataOnCampus,
    why: () => 'data must stay on campus and steady traffic does not need public bursting' },
  { kind: 'deployment', result: 'Community', when: 'The system is shared with other colleges', test: (x) => x.shared,
    why: () => 'several colleges with common needs share the system' },
  { kind: 'deployment', result: 'Public', when: 'Otherwise', test: () => true,
    why: () => 'there is no campus-only or sharing requirement, so public cloud avoids upfront hardware' },
];

function parse(input = {}) {
  const num = (v, name) => {
    const n = Number(v);
    if (v === '' || v == null || !Number.isFinite(n) || n < 0 || n > 1e7)
      throw new Error(`${name} must be a number from 0 to 10,000,000.`);
    return n;
  };
  if (!Array.isArray(input.hourlyRps) || input.hourlyRps.length !== C.hoursPerDay)
    throw new Error('Enter all 24 hourly request rates.');
  const vmSize = input.vmSize || 'auto';
  if (vmSize !== 'auto' && !Object.hasOwn(C.vm, vmSize)) throw new Error('Unknown VM size.');
  return {
    title: String(input.title || 'Untitled scenario').slice(0, 120),
    users: Math.round(num(input.users, 'Users')),
    storageGb: num(input.storageGb, 'Storage'),
    dataOutGb: num(input.dataOutGb, 'Data out'),
    hourlyRps: input.hourlyRps.map((v, h) => num(v, `Requests per second at hour ${h}`)),
    vmSize,
    osControl: !!input.osControl,
    dataOnCampus: !!input.dataOnCampus,
    shared: !!input.shared,
  };
}

export function calculateEstimate(raw) {
  const input = parse(raw);
  const rps = input.hourlyRps;
  const peak = Math.max(...rps);
  const facts = { ...input, peak, average: rps.reduce((a, b) => a + b, 0) / 24 };
  const pick = (kind) => RULES.find((r) => r.kind === kind && r.test(facts));
  const service = pick('service');
  const deployment = pick('deployment');

  const days = C.daysPerMonth;
  const monthHours = days * C.hoursPerDay;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const plan = (size) => {
    const vm = C.vm[size];
    const needed = rps.map((r) => instancesFor(r, vm.capacity));
    return { size, vm, needed, peakCount: Math.max(...needed), cost: sum(needed) * vm.price * days };
  };
  const chosen = input.vmSize === 'auto'
    ? Object.keys(C.vm).map(plan).sort((a, b) => a.cost - b.cost)[0]
    : plan(input.vmSize);
  const { vm, needed, peakCount } = chosen;

  const storage = input.storageGb * C.storagePerGb;
  const transfer = input.dataOutGb * C.transferPerGb;
  const row = (name, compute, extras = true) => {
    const s = extras ? storage : 0;
    const t = extras ? transfer : 0;
    return { name, compute, storage: s, transfer: t, total: compute + s + t };
  };
  const reservedRate = vm.price * (1 - C.reservedDiscount);
  const paasCompute = sum(rps.map((r) => instancesFor(r, C.paas.capacity))) * C.paas.price * days;
  const servers = instancesFor(peak, C.onPrem.capacity);
  const onPremMonthly = servers * (C.onPrem.purchase / C.onPrem.amortMonths + C.onPrem.upkeep);

  // Mixed plan: try every reserved count from 0 to the peak and keep the cheapest.
  let mixed;
  for (let r = 0; r <= peakCount; r++) {
    const reserved = r * reservedRate * monthHours;
    const onDemand = sum(needed.map((n) => Math.max(0, n - r))) * vm.price * days;
    if (!mixed || reserved + onDemand < mixed.compute)
      mixed = { reservedInstances: r, reservedCost: reserved, onDemandCost: onDemand, compute: reserved + onDemand };
  }

  // SaaS and on-premise follow the given formulas, with no separate storage or transfer charge.
  const costs = [
    row('On-Demand IaaS', chosen.cost),
    row('Reserved IaaS', peakCount * reservedRate * monthHours),
    row('PaaS', paasCompute),
    row('SaaS', input.users * C.saasPerUser, false),
    row('On-Premise', onPremMonthly, false),
    row(`Mixed Plan (${mixed.reservedInstances} reserved)`, mixed.compute),
  ];

  // New instances arrive one hour late. The first hour is assumed to be provisioned.
  const hours = needed.map((n, h) => {
    const breach = h > 0 && n > needed[h - 1];
    return { hour: h, rps: rps[h], needed: n, fixedPeak: peakCount, serving: breach ? needed[h - 1] : n, breach };
  });
  const idle = peakCount * 24 - sum(needed);
  const elasticity = {
    hours,
    wastePercent: (idle / (peakCount * 24)) * 100,
    saved: idle * vm.price * days,
    breachHours: hours.filter((x) => x.breach).map((x) => x.hour),
  };

  // Cumulative cash view: hardware is paid upfront for on-premise.
  const points = Array.from({ length: C.onPrem.amortMonths }, (_, i) => {
    const month = i + 1;
    return {
      month,
      onPrem: servers * (C.onPrem.purchase + C.onPrem.upkeep * month),
      iaas: costs[0].total * month,
      paas: costs[2].total * month,
    };
  });
  const firstMonth = (key) => points.find((p) => p.onPrem < p[key])?.month ?? null;

  return {
    input,
    recommendation: {
      service: service.result,
      deployment: deployment.result,
      reason: `${service.result} because ${service.why(facts)}. ${deployment.result} cloud because ${deployment.why(facts)}.`,
    },
    vm: { size: chosen.size, label: vm.label, peakInstances: peakCount },
    costs,
    mixedPlan: mixed,
    elasticity,
    breakEven: { points, iaasMonth: firstMonth('iaas'), paasMonth: firstMonth('paas'), servers },
  };
}
