import { CheckCircle2, Truck, Wrench, Box } from 'lucide-react';
export const activities = [
  { title: 'Repair completed', description: 'Receiving card · 4 units', time: 'Today, 10:24', Icon: CheckCircle2, tone: 'green' },
  { title: 'Parts transferred', description: 'LED module · 6 units to site', time: 'Today, 09:17', Icon: Truck, tone: 'blue' },
  { title: 'Sent for repair', description: 'Power supply · 2 units', time: 'Yesterday, 17:40', Icon: Wrench, tone: 'amber' },
  { title: 'Installation recorded', description: 'LED module (Leftover) · 20 units', time: 'Mar 24, 15:30', Icon: Box, tone: 'muted' },
];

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
// Dates are ISO days: `sent` is when the batch went to repair, `closed` when it was repaired or declared a
// total loss (null while it is still in repair).
export type RepairResult = 'In Repair' | 'Repaired' | 'Total Lost';
export type RepairRecord = { batch: string; quantity: number; sent: string; closed: string | null; result: RepairResult; note: string };
export type RepairCase = { id: string; part: string; fault: string; records: RepairRecord[] };
type Draft = Omit<RepairRecord, 'batch'>;
const IN_TRANSIT = 'In transit to site';
const open = (quantity: number, sent: string, stage: string): Draft => ({ quantity, sent, closed: null, result: 'In Repair', note: stage });
const fixed = (quantity: number, sent: string, closed: string, delivery = 'Returned to site'): Draft => ({ quantity, sent, closed, result: 'Repaired', note: delivery });
const lost = (quantity: number, sent: string, closed: string, reason: string): Draft => ({ quantity, sent, closed, result: 'Total Lost', note: reason });
const repairCase = (id: string, partNo: string, fault: string, ...records: Draft[]): RepairCase => ({ id, part: partNo, fault, records: records.map((r, i) => ({ batch: `B${i + 1}`, ...r })) });
export const repairCases: RepairCase[] = [
  repairCase('RC-2436', 'LM-P25-IN', 'Colour shift after power surge', open(46, '2025-12-29', 'Diagnosing')),
  repairCase('RC-2431', 'LM-P25-IN', 'Dead pixels / colour shift', fixed(20, '2025-12-21', '2025-12-28'), fixed(20, '2025-12-21', '2026-01-03'), open(12, '2025-12-26', 'Repairing'), lost(6, '2025-12-21', '2026-01-02', 'Burnt driver ICs, beyond repair')),
  repairCase('RC-2430', 'LM-P39-OUT', 'Water ingress damage', open(52, '2025-12-22', 'Diagnosing'), lost(8, '2025-12-22', '2025-12-30', 'Corroded beyond repair')),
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
  repairCase('RC-2370', 'LM-P39-OUT', 'Water ingress damage', lost(5, '2025-12-02', '2025-12-15', 'Corroded beyond repair'), fixed(30, '2025-12-02', '2025-12-22')),
  repairCase('RC-2362', 'FN-12', 'Bearing noise', fixed(8, '2025-12-01', '2025-12-19')),
  repairCase('RC-2355', 'SC-S2', 'Port failure', fixed(5, '2025-11-27', '2025-12-16')),
  repairCase('RC-2341', 'PS-5V60', 'Overheating shutdown', fixed(6, '2025-11-24', '2025-12-08'), fixed(4, '2025-11-24', '2025-12-12')),
];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
// Units of the given cases with one outcome.
export const unitsWith = (cases: RepairCase[], result: RepairResult) => sum(cases.flatMap(c => c.records).filter(r => r.result === result).map(r => r.quantity));
// Every unit received is in exactly one of the three outcomes, so received = inRepair + repaired + lost.
export function caseTotals(cases: RepairCase[]) {
  const inRepair = unitsWith(cases, 'In Repair'), repaired = unitsWith(cases, 'Repaired'), lostUnits = unitsWith(cases, 'Total Lost');
  return { received: inRepair + repaired + lostUnits, inRepair, repaired, lost: lostUnits };
}
// A case stays open while any of its units is still in repair; after that it is repair history.
export const isOpenCase = (c: RepairCase) => c.records.some(r => r.result === 'In Repair');
export const inTransitUnits = (cases: RepairCase[]) => sum(cases.flatMap(c => c.records).filter(r => r.result === 'Repaired' && r.note === IN_TRANSIT).map(r => r.quantity));
export const partName = (no: string) => parts.find(p => p.no === no)?.name ?? no;
export const partCategory = (no: string) => parts.find(p => p.no === no)?.category ?? '';
export type StockLocation = 'all' | 'client' | 'warehouse';
// Total, ready-to-use and faulty units of one part at one location. At the client site only units still in
// repair are unavailable: repaired units are usable again, and total-loss units are written off and no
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
