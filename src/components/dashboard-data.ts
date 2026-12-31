import { CheckCircle2, Truck, Wrench, XCircle, Replace, MonitorCheck, Undo2, PackagePlus } from 'lucide-react';

// Demonstration stock. `client` is everything the client site owns (including units away at the Repair Centre).
export type Part = { no: string; name: string; category: string; client: number; warehouse: number; warehouseBroken: number };
const part = (no: string, name: string, category: string, client: number, warehouse: number, warehouseBroken: number): Part => ({ no, name, category, client, warehouse, warehouseBroken });
export const parts: Part[] = [
  part('LM-P25-IN', 'LED Module P2.5 Indoor', 'Display Modules', 320, 860, 70),
  part('LM-P39-OUT', 'LED Module P3.9 Outdoor', 'Display Modules', 264, 700, 62),
  part('LM-LEFT', 'LED Module (Leftover)', 'Display Modules', 96, 180, 10),
  part('CP-500', 'LED Cabinet Panel 500×500', 'Display Modules', 110, 330, 24),
  part('MM-LOUV', 'Module Mask / Louver', 'Display Modules', 36, 96, 6),
  part('PS-5V40', 'Power Supply 5V 40A', 'Power Systems', 148, 380, 44),
  part('PS-5V60', 'Power Supply 5V 60A', 'Power Systems', 92, 240, 28),
  part('PD-BOX', 'Power Distribution Box', 'Power Systems', 38, 90, 8),
  part('SP-220', 'Surge Protector', 'Power Systems', 28, 70, 6),
  part('RC-A8', 'Receiving Card', 'Control & Signal', 112, 290, 36),
  part('SC-S2', 'Sending Card', 'Control & Signal', 34, 88, 12),
  part('VP-4K', 'Video Processor', 'Control & Signal', 12, 30, 4),
  part('HB-75', 'Hub Board', 'Control & Signal', 43, 112, 14),
  part('FC-16', 'Flat Ribbon Cable 16-pin', 'Cables & Connectors', 74, 190, 12),
  part('PC-15', 'Power Cable 1.5 m', 'Cables & Connectors', 52, 140, 9),
  part('SG-RJ45', 'Signal Cable RJ45', 'Cables & Connectors', 38, 100, 8),
  part('PN-CON', 'PowerCON Connector', 'Cables & Connectors', 15, 50, 5),
  part('CF-STD', 'Cabinet Frame', 'Structural & Other', 64, 160, 14),
  part('MG-M4', 'Magnetic Mount', 'Structural & Other', 120, 300, 10),
  part('FN-12', 'Cooling Fan', 'Structural & Other', 58, 150, 24),
  part('MB-L', 'Mounting Bracket', 'Structural & Other', 40, 70, 6),
];
export const partName = (no: string) => parts.find(p => p.no === no)?.name ?? no;
export const partCategory = (no: string) => parts.find(p => p.no === no)?.category ?? '';

// Repairs. One Repair ID is one repair job and can hold several different components. The units of each
// component are split into batches: a batch has its own Batch ID, quantity, result and dates, so parts of a
// repair can finish on different days. Dates are ISO days: `sent` is when the batch went to the Repair
// Centre, `closed` when it was repaired or declared not repairable (null while still under repair).
// Every unit keeps one Module ID for life; a module code is free text written by IDS staff after repair.
export type RepairResult = 'Under Repair' | 'Repair Completed' | 'Not Repairable';
export type RepairUnit = { id: string; code: string | null };
export type RepairBatch = { id: string; part: string; fault: string; quantity: number; sent: string; closed: string | null; result: RepairResult; note: string; units: RepairUnit[] };
export type Repair = { id: string; job: string; batches: RepairBatch[] };
type Draft = Pick<RepairBatch, 'quantity' | 'sent' | 'closed' | 'result' | 'note'>;
type Line = { part: string; fault: string; drafts: Draft[] };
const IN_TRANSIT = 'In transit to site';
const open = (quantity: number, sent: string, stage: string): Draft => ({ quantity, sent, closed: null, result: 'Under Repair', note: stage });
const fixed = (quantity: number, sent: string, closed: string, delivery = 'Returned to site'): Draft => ({ quantity, sent, closed, result: 'Repair Completed', note: delivery });
const lost = (quantity: number, sent: string, closed: string, reason: string): Draft => ({ quantity, sent, closed, result: 'Not Repairable', note: reason });
const line = (partNo: string, fault: string, ...drafts: Draft[]): Line => ({ part: partNo, fault, drafts });
const repair = (id: string, job: string, ...lines: Line[]) => ({ id, job, lines });
const pad = (n: number, size = 4) => String(n).padStart(size, '0');
// Sample identifiers, numbered per component so a Module ID never repeats. `S` marks a spare.
const counters = new Map<string, number>();
function sampleIds(partNo: string, quantity: number, mark = '') {
  const key = `${partNo}|${mark}`, start = counters.get(key) ?? 0;
  counters.set(key, start + quantity);
  return Array.from({ length: quantity }, (_, i) => `DEMO-${partNo}-${mark}${pad(start + i + 1)}`);
}
const repairDrafts = [
  repair('REP-2436', 'Main screen · power surge damage',
    line('LM-P25-IN', 'Colour shift after power surge', open(46, '2025-12-29', 'Diagnosing')),
    line('SP-220', 'Burnt after surge', open(4, '2025-12-29', 'Received'), lost(3, '2025-12-29', '2026-01-02', 'Protection element destroyed')),
    line('MG-M4', 'Weak magnets', open(4, '2025-12-29', 'Received'))),
  repair('REP-2431', 'Level 1 screen · display fault',
    line('LM-P25-IN', 'Dead pixels / colour shift', fixed(20, '2025-12-21', '2025-12-28'), fixed(20, '2025-12-21', '2026-01-03'), open(12, '2025-12-26', 'Repairing'), lost(6, '2025-12-21', '2026-01-02', 'Burnt driver ICs')),
    line('HB-75', 'Damaged connectors', open(10, '2025-12-21', 'Repairing'))),
  repair('REP-2430', 'Outdoor screen · water ingress',
    line('LM-P39-OUT', 'Water ingress damage', open(52, '2025-12-22', 'Diagnosing'), lost(8, '2025-12-22', '2025-12-30', 'Corroded by water')),
    line('PC-15', 'Worn insulation', open(6, '2025-12-22', 'Repairing'))),
  repair('REP-2428', 'Level 2 screen · faulty rows', line('LM-LEFT', 'Faulty LED rows', open(12, '2025-12-15', 'Testing'))),
  repair('REP-2427', 'Atrium screen · cabinet damage', line('CP-500', 'Bent frame, broken locks', fixed(10, '2025-12-18', '2025-12-29'), open(20, '2025-12-18', 'Repairing'))),
  repair('REP-2426', 'Entrance screen · front damage',
    line('MM-LOUV', 'Cracked mask', open(8, '2025-12-28', 'Received')),
    line('SG-RJ45', 'Broken clips', open(5, '2025-12-28', 'Received'))),
  repair('REP-2425', 'Main screen · power failure', line('PS-5V40', 'No output voltage', open(38, '2025-12-19', 'Repairing'), lost(4, '2025-12-19', '2025-12-27', 'Transformer burnt out'))),
  repair('REP-2424', 'Outdoor screen · overheating', line('PS-5V60', 'Overheating shutdown', fixed(6, '2025-12-14', '2025-12-24'), open(22, '2025-12-14', 'Testing'))),
  repair('REP-2423', 'Level 2 screen · power trip', line('PD-BOX', 'Tripped breaker fault', open(6, '2025-12-23', 'Diagnosing'))),
  repair('REP-2421', 'Atrium screen · no signal',
    line('RC-A8', 'No signal output', fixed(10, '2025-12-20', '2025-12-31'), open(30, '2025-12-20', 'Repairing')),
    line('CF-STD', 'Misaligned frame', open(6, '2025-12-20', 'Repairing'))),
  repair('REP-2420', 'Main screen · signal loss', line('SC-S2', 'Port failure', open(9, '2025-12-16', 'Testing'))),
  repair('REP-2419', 'Control room · flicker', line('VP-4K', 'Screen flicker', open(3, '2025-12-24', 'Diagnosing'))),
  repair('REP-2417', 'Level 1 screen · loose signal', line('FC-16', 'Intermittent contact', open(8, '2025-12-17', 'Testing'), lost(4, '2025-12-17', '2025-12-22', 'Not worth repairing'))),
  repair('REP-2414', 'Outdoor screen · loose power', line('PN-CON', 'Loose locking ring', open(3, '2025-12-26', 'Diagnosing'))),
  repair('REP-2411', 'Outdoor screen · fan noise', line('FN-12', 'Bearing noise', open(7, '2025-12-18', 'Testing'), lost(2, '2025-12-18', '2025-12-26', 'Seized motor'))),
  repair('REP-2410', 'Entrance screen · loose mount', line('MB-L', 'Stripped thread', open(1, '2025-12-27', 'Diagnosing'))),
  repair('REP-2398', 'Level 2 screen · no signal', line('RC-A8', 'No signal output', fixed(4, '2025-12-11', '2025-12-30', IN_TRANSIT))),
  repair('REP-2391', 'Main screen · dead pixels', line('LM-P25-IN', 'Dead pixels', lost(3, '2025-12-09', '2025-12-20', 'Cracked circuit board'), fixed(24, '2025-12-09', '2025-12-29', IN_TRANSIT))),
  repair('REP-2387', 'Level 1 screen · power failure',
    line('PS-5V40', 'No output voltage', fixed(16, '2025-12-08', '2025-12-28', IN_TRANSIT)),
    line('HB-75', 'Damaged connectors', fixed(12, '2025-12-08', '2025-12-28', IN_TRANSIT))),
  repair('REP-2370', 'Outdoor screen · water ingress', line('LM-P39-OUT', 'Water ingress damage', lost(5, '2025-12-02', '2025-12-15', 'Corroded by water'), fixed(30, '2025-12-02', '2025-12-22'))),
  repair('REP-2362', 'Outdoor screen · fan noise', line('FN-12', 'Bearing noise', fixed(8, '2025-12-01', '2025-12-19'))),
  repair('REP-2355', 'Atrium screen · signal loss', line('SC-S2', 'Port failure', fixed(5, '2025-11-27', '2025-12-16'))),
  repair('REP-2341', 'Main screen · overheating', line('PS-5V60', 'Overheating shutdown', fixed(6, '2025-11-24', '2025-12-08'), fixed(4, '2025-11-24', '2025-12-12'))),
];
// Batch IDs and Module IDs are numbered from the oldest repair to the newest.
let batchCount = 0;
export const repairs: Repair[] = [...repairDrafts].reverse().map(({ id, job, lines }) => ({ id, job, batches: lines.flatMap(l => l.drafts.map((d): RepairBatch => {
  const batchId = `BT-${pad(++batchCount)}`;
  // Free-text examples of a module code, not a format imposed on staff.
  const words = d.result === 'Repair Completed' && l.part.startsWith('LM-') ? (batchCount % 2 ? 'Checked panel /' : 'Riverside blue') : null;
  return { id: batchId, part: l.part, fault: l.fault, ...d, units: sampleIds(l.part, d.quantity).map((unitId, i) => ({ id: unitId, code: words ? `${words} ${id.slice(4)} ${pad(i + 1, 3)}` : null })) };
})) })).reverse();
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export const allBatches = (list: Repair[]) => list.flatMap(r => r.batches);
// Units of the given batches with one result.
export const unitsWith = (batches: RepairBatch[], result: RepairResult) => sum(batches.filter(b => b.result === result).map(b => b.quantity));
// Every unit received has exactly one of the three results, so received = underRepair + completed + notRepairable.
export function repairTotals(list: Repair[]) {
  const batches = allBatches(list);
  const underRepair = unitsWith(batches, 'Under Repair'), completed = unitsWith(batches, 'Repair Completed'), notRepairable = unitsWith(batches, 'Not Repairable');
  return { received: underRepair + completed + notRepairable, underRepair, completed, notRepairable };
}
// A repair stays open while any of its units is still under repair; after that it is repair history.
export const isOpenRepair = (r: Repair) => r.batches.some(b => b.result === 'Under Repair');
export const inTransitUnits = (list: Repair[]) => sum(allBatches(list).filter(b => b.result === 'Repair Completed' && b.note === IN_TRANSIT).map(b => b.quantity));
export type StockLocation = 'all' | 'client' | 'warehouse';
// Total, ready-to-use and faulty units of one part at one location. At the client site only units still under
// repair are unavailable: repaired units are usable again, and not-repairable units are written off and no
// longer part of the stock at all.
export function stock(item: Part, location: StockLocation): { total: number; available: number; faulty: number } {
  if (location === 'all') {
    const clientStock = stock(item, 'client'), warehouseStock = stock(item, 'warehouse');
    return {
      total: clientStock.total + warehouseStock.total,
      available: clientStock.available + warehouseStock.available,
      faulty: clientStock.faulty + warehouseStock.faulty,
    };
  }
  const total = location === 'warehouse' ? item.warehouse : item.client;
  const faulty = location === 'warehouse' ? item.warehouseBroken : unitsWith(allBatches(repairs).filter(b => b.part === item.no), 'Under Repair');
  return { total, available: total - faulty, faulty };
}
export function stockTotals(items: Part[], location: StockLocation) {
  const rows = items.map(item => stock(item, location));
  return { total: sum(rows.map(r => r.total)), available: sum(rows.map(r => r.available)), faulty: sum(rows.map(r => r.faulty)) };
}

// The combined view keeps quantities separated so every component has a real stock location.
export function inventoryRows(item: Part, location: StockLocation) {
  const locations: ('client' | 'warehouse')[] = location === 'all' ? ['client', 'warehouse'] : [location];
  return locations.map(place => ({ location: place, label: place === 'client' ? 'Client Site' : 'Warehouse', ...stock(item, place) }));
}

// Find components by their name, part number or category. A category match includes every component in it.
export function searchParts(items: Part[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;
  return items.filter(item => `${item.name} ${item.no} ${item.category}`.toLowerCase().includes(normalized));
}

// Movement history. Every recorded activity belongs to one category and says what moved, how many units,
// when, and from where to where. A completed repair always names the location the units were sent to.
export const activityCategories = [
  { key: 'sent', label: 'Sent for Repair', about: 'Faulty parts sent to the Repair Centre', Icon: Wrench, tone: 'amber' },
  { key: 'repaired', label: 'Repair Completed', about: 'Repaired parts sent back to a location', Icon: CheckCircle2, tone: 'green' },
  { key: 'not-repairable', label: 'Not Repairable', about: 'Could not be repaired and written off', Icon: XCircle, tone: 'red' },
  { key: 'replaced', label: 'Parts Replaced', about: 'Faulty parts swapped with spares', Icon: Replace, tone: 'violet' },
  { key: 'installed', label: 'Installation Recorded', about: 'Parts installed, with leftovers noted', Icon: MonitorCheck, tone: 'blue' },
  { key: 'delivered', label: 'Delivered to Site', about: 'Stock sent from Warehouse to Client Site', Icon: Truck, tone: 'teal' },
  { key: 'returned', label: 'Returned to Warehouse', about: 'Unused stock sent back to Warehouse', Icon: Undo2, tone: 'muted' },
  { key: 'received', label: 'New Stock Received', about: 'New parts received at the Warehouse', Icon: PackagePlus, tone: 'sky' },
] as const;
export type ActivityCategory = typeof activityCategories[number]['key'];
export type ActivityPlace = 'Client Site' | 'Warehouse' | 'Repair Centre' | 'Supplier' | 'Written off';
// `replacedBy` is the Module ID of the spare fitted in place of a faulty unit (Parts Replaced only).
export type ActivityUnit = { id: string; code: string | null; replacedBy: string | null };
export type Activity = { id: string; category: ActivityCategory; at: string; part: string; quantity: number; from: ActivityPlace; to: ActivityPlace; detail: string; repair: string | null; batch: string | null; units: ActivityUnit[] };
type ActivityDraft = Omit<Activity, 'id'>;
const SITE = 'Client Site', WH = 'Warehouse', RC = 'Repair Centre';
const act = (category: ActivityCategory, at: string, partNo: string, quantity: number, from: ActivityPlace, to: ActivityPlace, detail: string): ActivityDraft => ({ category, at, part: partNo, quantity, from, to, detail, repair: null, batch: null, units: [] });
const stockActivities: ActivityDraft[] = [
  act('delivered', '2025-12-28T07:40', 'LM-P25-IN', 46, WH, SITE, 'Spares to cover modules away for repair'),
  act('delivered', '2025-12-21T07:30', 'RC-A8', 20, WH, SITE, 'Spares to cover cards away for repair'),
  act('returned', '2025-12-19T16:00', 'CF-STD', 6, SITE, WH, 'Unused frames after installation'),
  act('installed', '2025-12-18T15:30', 'LM-P25-IN', 96, SITE, SITE, 'Level 2 screen installed · 20 modules left over, recorded as LED Module (Leftover)'),
  act('installed', '2025-12-18T11:20', 'PS-5V40', 12, SITE, SITE, 'Level 2 screen installed · 2 units left over, kept as site spares'),
  act('delivered', '2025-12-17T09:00', 'PS-5V40', 14, WH, SITE, 'Stock for the Level 2 screen installation'),
  act('returned', '2025-12-16T15:10', 'FC-16', 10, SITE, WH, 'Surplus cables sent back'),
  act('received', '2025-12-15T10:30', 'LM-P25-IN', 200, 'Supplier', WH, 'New shipment checked and shelved'),
  act('installed', '2025-12-12T14:00', 'RC-A8', 24, SITE, SITE, 'Atrium screen installed · no leftovers'),
  act('received', '2025-12-10T09:45', 'PS-5V60', 60, 'Supplier', WH, 'New shipment checked and shelved'),
];
// Repair activities come straight from the repair records, so Movement History and Repair Tracking always
// agree. For each component of a repair: the faulty units are replaced with spares on site (Parts Replaced),
// taken to the Repair Centre (Sent for Repair), and each batch later ends as Repair Completed or Not Repairable.
let slot = 0;
const clock = (date: string, hour: number) => `${date}T${pad(hour + slot % 2, 2)}:${pad(slot++ * 7 % 60, 2)}`;
const repairActivities: ActivityDraft[] = [...repairs].reverse().flatMap(r => {
  const groups = new Map<string, RepairBatch[]>();
  for (const b of r.batches) groups.set(`${b.part}|${b.sent}`, [...(groups.get(`${b.part}|${b.sent}`) ?? []), b]);
  const taken = [...groups.values()].flatMap((batches): ActivityDraft[] => {
    const first = batches[0];
    if (!first) return [];
    const units = batches.flatMap(b => b.units), n = units.length, spares = sampleIds(first.part, n, 'S');
    const shared = { part: first.part, quantity: n, repair: r.id, batch: null };
    return [
      { ...shared, category: 'replaced', at: clock(first.sent, 8), from: SITE, to: SITE, detail: `${n} faulty ${n === 1 ? 'unit' : 'units'} removed and replaced with ${n} ${n === 1 ? 'spare' : 'spares'} from site stock`, units: units.map((u, i) => ({ id: u.id, code: null, replacedBy: spares[i] ?? null })) },
      { ...shared, category: 'sent', at: clock(first.sent, 10), from: SITE, to: RC, detail: first.fault, units: units.map(u => ({ id: u.id, code: null, replacedBy: null })) },
    ];
  });
  const closed = r.batches.flatMap((b): ActivityDraft[] => {
    if (!b.closed || b.result === 'Under Repair') return [];
    const done = b.result === 'Repair Completed';
    return [{ category: done ? 'repaired' : 'not-repairable', at: clock(b.closed, 14), part: b.part, quantity: b.quantity, from: RC, to: done ? SITE : 'Written off',
      detail: done ? (b.note === IN_TRANSIT ? 'Repaired and tested, on the way to the site' : 'Repaired, tested and returned to the site') : b.note,
      repair: r.id, batch: b.id, units: b.units.map(u => ({ id: u.id, code: done ? u.code : null, replacedBy: null })) }];
  });
  return [...taken, ...closed];
});
// Newest first. Activity IDs are numbered from the oldest activity to the newest.
export const activityLog: Activity[] = [...stockActivities, ...repairActivities].sort((a, b) => b.at.localeCompare(a.at)).map((a, i, all) => ({ id: `ACT-${pad(all.length - i)}`, ...a }));
export const activityCategory = (key: ActivityCategory) => activityCategories.find(c => c.key === key) ?? activityCategories[0];
export const activityCount = (key: ActivityCategory) => activityLog.filter(a => a.category === key).length;
export const activityTime = (iso: string) => `${new Date(`${iso}:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} · ${iso.slice(11)}`;
// Where the units went: one place when they stayed put (replacements, installations), otherwise from → to.
export const activityRoute = (a: Activity) => a.from === a.to ? a.to : `${a.from} → ${a.to}`;

function dateSearch(iso: string) {
  const date = iso.slice(0, 10), [year, month, day] = date.split('-');
  return [date, `${day}/${month}/${year}`, `${year}/${month}/${day}`,
    new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
    new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })].join(' ');
}
function matchesSearch(fields: string[], query: string) {
  const text = fields.join(' ').toLowerCase();
  const needle = query.trim().toLowerCase();
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const namedDate = needle.match(/^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/) ?? needle.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (namedDate) {
    const monthFirst = /^[a-z]/.test(namedDate[1] ?? '');
    const month = months.indexOf((namedDate[monthFirst ? 1 : 2] ?? '').slice(0, 3)) + 1;
    const day = namedDate[monthFirst ? 2 : 1] ?? '';
    if (month) return text.includes(`${namedDate[3]}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`);
  }
  return needle.split(/\s+/).every(word => text.includes(word));
}
// Both searches cover every identifier shown: Repair ID, Batch ID, Activity ID, Module ID and module code.
export function searchRepairs(list: Repair[], query: string) {
  return list.filter(r => matchesSearch([r.id, r.job, ...r.batches.flatMap(b => [b.id, b.part, partName(b.part), partCategory(b.part), b.fault, b.note, b.result,
    dateSearch(b.sent), b.closed ? dateSearch(b.closed) : '', ...b.units.flatMap(u => [u.id, u.code ?? ''])])], query));
}
export function searchActivities(activities: Activity[], query: string) {
  return activities.filter(a => matchesSearch([a.id, activityCategory(a.category).label, a.part, partName(a.part), partCategory(a.part),
    a.detail, a.repair ?? '', a.batch ?? '', a.from, a.to, dateSearch(a.at), ...a.units.flatMap(u => [u.id, u.code ?? '', u.replacedBy ?? ''])], query));
}
