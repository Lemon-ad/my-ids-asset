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

// One list of repair jobs. A job is "under repair" until its stage is Completed; from then on it only
// appears in the repair history.
export type RepairStage = 'Received' | 'Diagnosing' | 'Repairing' | 'Testing' | 'Completed';
export type Repair = { id: string; part: string; quantity: number; fault: string; stage: RepairStage; received: string; date: string; delivery: string };
const job = (id: string, partNo: string, quantity: number, fault: string, stage: RepairStage, received: string, date: string, delivery = ''): Repair => ({ id, part: partNo, quantity, fault, stage, received, date, delivery });
export const repairs: Repair[] = [
  job('RC-2431', 'LM-P25-IN', 58, 'Dead pixels / colour shift', 'Repairing', 'Dec 21', 'Jan 6'),
  job('RC-2430', 'LM-P39-OUT', 52, 'Water ingress damage', 'Diagnosing', 'Dec 22', 'Jan 8'),
  job('RC-2428', 'LM-LEFT', 12, 'Faulty LED rows', 'Testing', 'Dec 15', 'Jan 2'),
  job('RC-2427', 'CP-500', 20, 'Bent frame, broken locks', 'Repairing', 'Dec 18', 'Jan 7'),
  job('RC-2426', 'MM-LOUV', 8, 'Cracked mask', 'Received', 'Dec 28', 'Jan 12'),
  job('RC-2425', 'PS-5V40', 38, 'No output voltage', 'Repairing', 'Dec 19', 'Jan 5'),
  job('RC-2424', 'PS-5V60', 22, 'Overheating shutdown', 'Testing', 'Dec 14', 'Jan 2'),
  job('RC-2423', 'PD-BOX', 6, 'Tripped breaker fault', 'Diagnosing', 'Dec 23', 'Jan 9'),
  job('RC-2422', 'SP-220', 4, 'Burnt after surge', 'Received', 'Dec 29', 'Jan 13'),
  job('RC-2421', 'RC-A8', 30, 'No signal output', 'Repairing', 'Dec 20', 'Jan 6'),
  job('RC-2420', 'SC-S2', 9, 'Port failure', 'Testing', 'Dec 16', 'Jan 3'),
  job('RC-2419', 'VP-4K', 3, 'Screen flicker', 'Diagnosing', 'Dec 24', 'Jan 9'),
  job('RC-2418', 'HB-75', 10, 'Damaged connectors', 'Repairing', 'Dec 21', 'Jan 7'),
  job('RC-2417', 'FC-16', 8, 'Intermittent contact', 'Testing', 'Dec 17', 'Jan 2'),
  job('RC-2416', 'PC-15', 6, 'Worn insulation', 'Repairing', 'Dec 22', 'Jan 5'),
  job('RC-2415', 'SG-RJ45', 5, 'Broken clips', 'Received', 'Dec 28', 'Jan 10'),
  job('RC-2414', 'PN-CON', 3, 'Loose locking ring', 'Diagnosing', 'Dec 26', 'Jan 8'),
  job('RC-2413', 'CF-STD', 6, 'Misaligned frame', 'Repairing', 'Dec 20', 'Jan 7'),
  job('RC-2412', 'MG-M4', 4, 'Weak magnets', 'Received', 'Dec 29', 'Jan 12'),
  job('RC-2411', 'FN-12', 7, 'Bearing noise', 'Testing', 'Dec 18', 'Jan 3'),
  job('RC-2410', 'MB-L', 1, 'Stripped thread', 'Diagnosing', 'Dec 27', 'Jan 9'),
  job('RC-2398', 'RC-A8', 4, 'No signal output', 'Completed', 'Dec 11', 'Dec 30', 'In transit to site'),
  job('RC-2391', 'LM-P25-IN', 24, 'Dead pixels', 'Completed', 'Dec 9', 'Dec 29', 'In transit to site'),
  job('RC-2387', 'PS-5V40', 16, 'No output voltage', 'Completed', 'Dec 8', 'Dec 28', 'In transit to site'),
  job('RC-2384', 'HB-75', 12, 'Damaged connectors', 'Completed', 'Dec 8', 'Dec 28', 'In transit to site'),
  job('RC-2370', 'LM-P39-OUT', 30, 'Water ingress damage', 'Completed', 'Dec 2', 'Dec 22', 'Returned to site'),
  job('RC-2362', 'FN-12', 8, 'Bearing noise', 'Completed', 'Dec 1', 'Dec 19', 'Returned to site'),
  job('RC-2355', 'SC-S2', 5, 'Port failure', 'Completed', 'Nov 27', 'Dec 16', 'Returned to site'),
  job('RC-2341', 'PS-5V60', 10, 'Overheating shutdown', 'Completed', 'Nov 24', 'Dec 12', 'Returned to site'),
];
export const underRepair = () => repairs.filter(r => r.stage !== 'Completed');
export const repairHistory = () => repairs.filter(r => r.stage === 'Completed');
export const partName = (no: string) => parts.find(p => p.no === no)?.name ?? no;
export const partCategory = (no: string) => parts.find(p => p.no === no)?.category ?? '';
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export const quantityOf = (jobs: Repair[]) => sum(jobs.map(r => r.quantity));
export type StockLocation = 'client' | 'warehouse';
// Total, ready-to-use and faulty units of one part at one location.
export function stock(item: Part, location: StockLocation) {
  const total = location === 'warehouse' ? item.warehouse : item.client;
  const faulty = location === 'warehouse' ? item.warehouseBroken : quantityOf(underRepair().filter(r => r.part === item.no));
  return { total, available: total - faulty, faulty };
}
export function stockTotals(items: Part[], location: StockLocation) {
  const rows = items.map(item => stock(item, location));
  return { total: sum(rows.map(r => r.total)), available: sum(rows.map(r => r.available)), faulty: sum(rows.map(r => r.faulty)) };
}
