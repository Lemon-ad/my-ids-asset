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

// Repair cases. One case (one delivery of a component to the Repair Centre) is split into batches, and each
// batch carries its own quantity, outcome and dates, so parts of a case can finish on different days.
// Dates are ISO days: `sent` is when the batch went to repair, `closed` when it was repaired or declared
// not repairable (null while it is still in repair).
export type RepairResult = 'In Repair' | 'Repaired' | 'Not Repairable';
export type RepairRecord = { batch: string; quantity: number; sent: string; closed: string | null; result: RepairResult; note: string };
export type RepairCase = { id: string; part: string; fault: string; records: RepairRecord[] };
type Draft = Omit<RepairRecord, 'batch'>;
const IN_TRANSIT = 'In transit to site';
const open = (quantity: number, sent: string, stage: string): Draft => ({ quantity, sent, closed: null, result: 'In Repair', note: stage });
const fixed = (quantity: number, sent: string, closed: string, delivery = 'Returned to site'): Draft => ({ quantity, sent, closed, result: 'Repaired', note: delivery });
const lost = (quantity: number, sent: string, closed: string, reason: string): Draft => ({ quantity, sent, closed, result: 'Not Repairable', note: reason });
const repairCase = (id: string, partNo: string, fault: string, ...records: Draft[]): RepairCase => ({ id, part: partNo, fault, records: records.map((r, i) => ({ batch: `B${i + 1}`, ...r })) });
export const repairCases: RepairCase[] = [
  repairCase('RC-2436', 'LM-P25-IN', 'Colour shift after power surge', open(46, '2025-12-29', 'Diagnosing')),
  repairCase('RC-2431', 'LM-P25-IN', 'Dead pixels / colour shift', fixed(20, '2025-12-21', '2025-12-28'), fixed(20, '2025-12-21', '2026-01-03'), open(12, '2025-12-26', 'Repairing'), lost(6, '2025-12-21', '2026-01-02', 'Burnt driver ICs')),
  repairCase('RC-2430', 'LM-P39-OUT', 'Water ingress damage', open(52, '2025-12-22', 'Diagnosing'), lost(8, '2025-12-22', '2025-12-30', 'Corroded by water')),
  repairCase('RC-2428', 'LM-LEFT', 'Faulty LED rows', open(12, '2025-12-15', 'Testing')),
  repairCase('RC-2427', 'CP-500', 'Bent frame, broken locks', fixed(10, '2025-12-18', '2025-12-29'), open(20, '2025-12-18', 'Repairing')),
  repairCase('RC-2426', 'MM-LOUV', 'Cracked mask', open(8, '2025-12-28', 'Received')),
  repairCase('RC-2425', 'PS-5V40', 'No output voltage', open(38, '2025-12-19', 'Repairing'), lost(4, '2025-12-19', '2025-12-27', 'Transformer burnt out')),
  repairCase('RC-2424', 'PS-5V60', 'Overheating shutdown', fixed(6, '2025-12-14', '2025-12-24'), open(22, '2025-12-14', 'Testing')),
  repairCase('RC-2423', 'PD-BOX', 'Tripped breaker fault', open(6, '2025-12-23', 'Diagnosing')),
  repairCase('RC-2422', 'SP-220', 'Burnt after surge', open(4, '2025-12-29', 'Received'), lost(3, '2025-12-29', '2026-01-02', 'Protection element destroyed')),
  repairCase('RC-2421', 'RC-A8', 'No signal output', fixed(10, '2025-12-20', '2025-12-31'), open(30, '2025-12-20', 'Repairing')),
  repairCase('RC-2420', 'SC-S2', 'Port failure', open(9, '2025-12-16', 'Testing')),
  repairCase('RC-2419', 'VP-4K', 'Screen flicker', open(3, '2025-12-24', 'Diagnosing')),
  repairCase('RC-2418', 'HB-75', 'Damaged connectors', open(10, '2025-12-21', 'Repairing')),
  repairCase('RC-2417', 'FC-16', 'Intermittent contact', open(8, '2025-12-17', 'Testing'), lost(4, '2025-12-17', '2025-12-22', 'Not worth repairing')),
  repairCase('RC-2416', 'PC-15', 'Worn insulation', open(6, '2025-12-22', 'Repairing')),
  repairCase('RC-2415', 'SG-RJ45', 'Broken clips', open(5, '2025-12-28', 'Received')),
  repairCase('RC-2414', 'PN-CON', 'Loose locking ring', open(3, '2025-12-26', 'Diagnosing')),
  repairCase('RC-2413', 'CF-STD', 'Misaligned frame', open(6, '2025-12-20', 'Repairing')),
  repairCase('RC-2412', 'MG-M4', 'Weak magnets', open(4, '2025-12-29', 'Received')),
  repairCase('RC-2411', 'FN-12', 'Bearing noise', open(7, '2025-12-18', 'Testing'), lost(2, '2025-12-18', '2025-12-26', 'Seized motor')),
  repairCase('RC-2410', 'MB-L', 'Stripped thread', open(1, '2025-12-27', 'Diagnosing')),
  repairCase('RC-2398', 'RC-A8', 'No signal output', fixed(4, '2025-12-11', '2025-12-30', IN_TRANSIT)),
  repairCase('RC-2391', 'LM-P25-IN', 'Dead pixels', lost(3, '2025-12-09', '2025-12-20', 'Cracked circuit board'), fixed(24, '2025-12-09', '2025-12-29', IN_TRANSIT)),
  repairCase('RC-2387', 'PS-5V40', 'No output voltage', fixed(16, '2025-12-08', '2025-12-28', IN_TRANSIT)),
  repairCase('RC-2384', 'HB-75', 'Damaged connectors', fixed(12, '2025-12-08', '2025-12-28', IN_TRANSIT)),
  repairCase('RC-2370', 'LM-P39-OUT', 'Water ingress damage', lost(5, '2025-12-02', '2025-12-15', 'Corroded by water'), fixed(30, '2025-12-02', '2025-12-22')),
  repairCase('RC-2362', 'FN-12', 'Bearing noise', fixed(8, '2025-12-01', '2025-12-19')),
  repairCase('RC-2355', 'SC-S2', 'Port failure', fixed(5, '2025-11-27', '2025-12-16')),
  repairCase('RC-2341', 'PS-5V60', 'Overheating shutdown', fixed(6, '2025-11-24', '2025-12-08'), fixed(4, '2025-11-24', '2025-12-12')),
];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
// Units of the given cases with one outcome.
export const unitsWith = (cases: RepairCase[], result: RepairResult) => sum(cases.flatMap(c => c.records).filter(r => r.result === result).map(r => r.quantity));
// Every unit received is in exactly one of the three outcomes, so received = inRepair + repaired + lost.
export function caseTotals(cases: RepairCase[]) {
  const inRepair = unitsWith(cases, 'In Repair'), repaired = unitsWith(cases, 'Repaired'), lostUnits = unitsWith(cases, 'Not Repairable');
  return { received: inRepair + repaired + lostUnits, inRepair, repaired, lost: lostUnits };
}
// A case stays open while any of its units is still in repair; after that it is repair history.
export const isOpenCase = (c: RepairCase) => c.records.some(r => r.result === 'In Repair');
export const inTransitUnits = (cases: RepairCase[]) => sum(cases.flatMap(c => c.records).filter(r => r.result === 'Repaired' && r.note === IN_TRANSIT).map(r => r.quantity));
export const partName = (no: string) => parts.find(p => p.no === no)?.name ?? no;
export const partCategory = (no: string) => parts.find(p => p.no === no)?.category ?? '';
export type StockLocation = 'all' | 'client' | 'warehouse';
// Total, ready-to-use and faulty units of one part at one location. At the client site only units still in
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
  const faulty = location === 'warehouse' ? item.warehouseBroken : unitsWith(repairCases.filter(c => c.part === item.no), 'In Repair');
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
export type Activity = { id: string; category: ActivityCategory; at: string; part: string; quantity: number; from: ActivityPlace; to: ActivityPlace; detail: string; ref: string | null };
const SITE = 'Client Site', WH = 'Warehouse', RC = 'Repair Centre';
const act = (category: ActivityCategory, at: string, partNo: string, quantity: number, from: ActivityPlace, to: ActivityPlace, detail: string, ref: string | null = null) => ({ category, at, part: partNo, quantity, from, to, detail, ref });
export const activityLog: Activity[] = [
  act('repaired', '2026-01-03T10:24', 'LM-P25-IN', 20, RC, SITE, 'Second batch repaired and tested', 'RC-2431'),
  act('not-repairable', '2026-01-02T17:05', 'LM-P25-IN', 6, RC, 'Written off', 'Burnt driver ICs', 'RC-2431'),
  act('not-repairable', '2026-01-02T16:30', 'SP-220', 3, RC, 'Written off', 'Protection element destroyed', 'RC-2422'),
  act('repaired', '2025-12-31T15:40', 'RC-A8', 10, RC, SITE, 'First batch repaired and tested', 'RC-2421'),
  act('repaired', '2025-12-30T16:20', 'RC-A8', 4, RC, SITE, 'Repaired, on the way to the site', 'RC-2398'),
  act('not-repairable', '2025-12-30T15:00', 'LM-P39-OUT', 8, RC, 'Written off', 'Corroded by water', 'RC-2430'),
  act('sent', '2025-12-29T09:25', 'SP-220', 7, SITE, RC, 'Burnt after surge', 'RC-2422'),
  act('repaired', '2025-12-29T13:15', 'LM-P25-IN', 24, RC, SITE, 'Repaired, on the way to the site', 'RC-2391'),
  act('repaired', '2025-12-29T11:00', 'CP-500', 10, RC, SITE, 'Frames straightened, locks replaced', 'RC-2427'),
  act('sent', '2025-12-29T09:10', 'LM-P25-IN', 46, SITE, RC, 'Colour shift after power surge', 'RC-2436'),
  act('replaced', '2025-12-29T09:00', 'SP-220', 7, SITE, SITE, '7 burnt surge protectors replaced with 7 spares from site stock'),
  act('replaced', '2025-12-29T08:40', 'LM-P25-IN', 46, SITE, SITE, '46 faulty modules on the main screen replaced with 46 spares from site stock'),
  act('delivered', '2025-12-28T09:17', 'LM-P25-IN', 46, WH, SITE, 'Spares to cover modules away for repair'),
  act('repaired', '2025-12-28T12:10', 'PS-5V40', 16, RC, SITE, 'Repaired, on the way to the site', 'RC-2387'),
  act('sent', '2025-12-28T14:05', 'MM-LOUV', 8, SITE, RC, 'Cracked mask', 'RC-2426'),
  act('not-repairable', '2025-12-27T11:45', 'PS-5V40', 4, RC, 'Written off', 'Transformer burnt out', 'RC-2425'),
  act('sent', '2025-12-26T11:30', 'LM-P25-IN', 12, SITE, RC, 'Dead pixels / colour shift', 'RC-2431'),
  act('sent', '2025-12-22T10:00', 'LM-P39-OUT', 60, SITE, RC, 'Water ingress damage', 'RC-2430'),
  act('replaced', '2025-12-22T09:20', 'LM-P39-OUT', 60, SITE, SITE, '60 water-damaged modules on the outdoor screen replaced with 60 spares from site stock'),
  act('delivered', '2025-12-21T14:30', 'RC-A8', 20, WH, SITE, 'Spares to cover cards away for repair'),
  act('replaced', '2025-12-20T10:10', 'RC-A8', 40, SITE, SITE, '40 receiving cards with no signal replaced with 40 spares from site stock'),
  act('returned', '2025-12-19T16:00', 'CF-STD', 6, SITE, WH, 'Unused frames after installation'),
  act('installed', '2025-12-18T15:30', 'LM-P25-IN', 96, SITE, SITE, 'Level 2 screen installed · 20 modules left over, recorded as LED Module (Leftover)'),
  act('installed', '2025-12-18T11:20', 'PS-5V40', 12, SITE, SITE, 'Level 2 screen installed · 2 units left over, kept as site spares'),
  act('delivered', '2025-12-17T09:00', 'PS-5V40', 14, WH, SITE, 'Stock for the Level 2 screen installation'),
  act('returned', '2025-12-16T15:10', 'FC-16', 10, SITE, WH, 'Surplus cables sent back'),
  act('received', '2025-12-15T10:30', 'LM-P25-IN', 200, 'Supplier', WH, 'New shipment checked and shelved'),
  act('installed', '2025-12-12T14:00', 'RC-A8', 24, SITE, SITE, 'Atrium screen installed · no leftovers'),
  act('received', '2025-12-10T09:45', 'PS-5V60', 60, 'Supplier', WH, 'New shipment checked and shelved'),
].sort((a, b) => b.at.localeCompare(a.at)).map((a, i, all) => ({ id: `MV-${String(all.length - i).padStart(4, '0')}`, ...a }));
export const activityCategory = (key: ActivityCategory) => activityCategories.find(c => c.key === key) ?? activityCategories[0];
export const activityCount = (key: ActivityCategory) => activityLog.filter(a => a.category === key).length;
export const activityTime = (iso: string) => `${new Date(`${iso}:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} · ${iso.slice(11)}`;
// Where the units went: one place when they stayed put (replacements, installations), otherwise from → to.
export const activityRoute = (a: Activity) => a.from === a.to ? a.to : `${a.from} → ${a.to}`;

// Sample identities only. The original ID stays stable; a separate code exists only after repair.
export function repairUnits(c: RepairCase, r: RepairRecord) {
  return Array.from({ length: r.quantity }, (_, i) => ({
    id: `DEMO-MID-${c.id.slice(3)}-${r.batch}-${String(i + 1).padStart(3, '0')}`,
    // Free-text examples, not a format imposed on staff-entered codes.
    code: r.result === 'Repaired' && c.part.startsWith('LM-') ? `${r.batch === 'B2' ? 'Riverside blue' : 'Checked panel /'} ${c.id.slice(3)} ${String(i + 1).padStart(3, '0')}` : null,
  }));
}
export function activityBatches(a: Activity) {
  const c = repairCases.find(item => item.id === a.ref && item.part === a.part);
  if (!c) return [];
  return c.records.filter(r => a.category === 'sent' ? r.sent === a.at.slice(0, 10) :
    r.closed === a.at.slice(0, 10) && r.result === (a.category === 'repaired' ? 'Repaired' : 'Not Repairable'))
    .map(r => ({ batch: r.batch, units: repairUnits(c, r).map(u => ({ ...u, code: a.category === 'repaired' ? u.code : null })) }));
}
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
export function searchRepairCases(cases: RepairCase[], query: string) {
  return cases.filter(c => matchesSearch([c.id, c.part, partName(c.part), partCategory(c.part), c.fault,
    ...c.records.flatMap(r => [r.batch, `${c.id}-${r.batch}`, r.note, r.result, dateSearch(r.sent), r.closed ? dateSearch(r.closed) : '',
      ...repairUnits(c, r).flatMap(u => [u.id, u.code ?? ''])])], query));
}
export function searchActivities(activities: Activity[], query: string) {
  return activities.filter(a => matchesSearch([a.id, activityCategory(a.category).label, a.part, partName(a.part), partCategory(a.part),
    a.detail, a.ref ?? '', a.from, a.to, dateSearch(a.at),
    ...activityBatches(a).flatMap(b => [b.batch, ...b.units.flatMap(u => [u.id, u.code ?? ''])])], query));
}
