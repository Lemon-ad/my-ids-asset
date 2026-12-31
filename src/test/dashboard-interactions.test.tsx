import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentSummary } from '@/components/component-summary';
import { categories } from '@/components/component-summary';
import { activityCategories, activityCount, activityLog, activityRoute, inventoryRows, parts, repairs, repairTotals, allBatches, inTransitUnits, isOpenRepair, searchParts, stock, stockTotals } from '@/components/dashboard-data';
import { PartsMap, ROAD, STAGE, TRUCK_RUN, TRUCK_SCALE, truckRun } from '@/components/parts-map';
afterEach(cleanup);
describe('Contextual inventory interactions', () => {
 it('keeps building details hidden by default and reveals distinct location figures only while active', () => {
  render(<PartsMap/>);
  const site=screen.getByRole('button',{name:'Explore Client Site'});
  const warehouse=screen.getByRole('button',{name:'Explore Warehouse'});
  const repair=screen.getByRole('button',{name:'Explore Repair Centre'});
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  fireEvent.mouseEnter(site);
  expect(screen.getByRole('status',{name:'Client Site inventory'})).toHaveTextContent('1,794');
  fireEvent.mouseLeave(site);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  fireEvent.mouseEnter(warehouse);
  expect(screen.getByRole('status',{name:'Warehouse inventory'})).toHaveTextContent('4,626');
  fireEvent.mouseLeave(warehouse);
  fireEvent.mouseEnter(repair);
  expect(screen.getByRole('status',{name:'Repair Centre inventory'})).toHaveTextContent('56');
 });
 it('opens My Inventory from Client Site and Warehouse, and Repair Tracking from the Repair Centre', () => {
  const onOpen=vi.fn();
  render(<PartsMap onOpen={onOpen}/>);
  fireEvent.click(screen.getByRole('button',{name:'Explore Client Site'}));
  fireEvent.click(screen.getByRole('button',{name:'Explore Warehouse'}));
  fireEvent.click(screen.getByRole('button',{name:'Explore Repair Centre'}));
  expect(onOpen.mock.calls.map(call => call[0])).toEqual(['client','warehouse','repair']);
  fireEvent.mouseEnter(screen.getByRole('button',{name:'Explore Repair Centre'}));
  expect(screen.getByRole('status',{name:'Repair Centre inventory'})).toHaveTextContent('Open Repair Tracking');
 });
 it('on touch, the first tap reveals the building details and the second tap opens its page', () => {
  const onOpen=vi.fn();
  render(<PartsMap onOpen={onOpen}/>);
  const button=screen.getByRole('button',{name:'Explore Warehouse'});
  fireEvent.touchStart(button); fireEvent.click(button);
  expect(screen.getByRole('status',{name:'Warehouse inventory'})).toHaveTextContent('4,214');
  expect(onOpen).not.toHaveBeenCalled();
  fireEvent.touchStart(button); fireEvent.click(button);
  expect(onOpen).toHaveBeenCalledWith('warehouse');
 });
 it('opens My Inventory at the chosen category from the Component Summary list', () => {
  const onDetails=vi.fn();
  render(<ComponentSummary onDetails={onDetails}/>);
  fireEvent.click(screen.getByRole('button',{name:'Open Power Systems in My Inventory: 306 parts'}));
  expect(onDetails).toHaveBeenCalledWith('Power Systems');
 });
 it('shows selected segment quantity and percentage, and hides them on leave', () => {
  render(<ComponentSummary onDetails={() => {}}/>);
  const segment=screen.getByRole('button',{name:'Display Modules: 826 parts, 46 percent'});
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  fireEvent.mouseEnter(segment);
  expect(screen.getByRole('status')).toHaveTextContent('Display Modules46% (826 Parts)');
  fireEvent.mouseLeave(segment);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
 });
 it('supports tap-to-reveal and tap-again dismissal for chart segments', () => {
  render(<ComponentSummary onDetails={() => {}}/>);
  const segment=screen.getByRole('button',{name:'Power Systems: 306 parts, 17 percent'});
  fireEvent.click(segment);
  expect(screen.getByRole('status')).toHaveTextContent('Power Systems17% (306 Parts)');
  fireEvent.click(segment);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
 });
});

describe('Supplied road model and single-truck movement', () => {
 it('renders the supplied road once with exactly one fixed truck view, paused and resumed from the truck itself', () => {
  render(<PartsMap/>);
  expect(screen.getAllByTestId('road-model')).toHaveLength(1);
  expect(screen.getAllByTestId('delivery-truck')).toHaveLength(1);
  const vehicle=screen.getByTestId('delivery-truck');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Play truck animation');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Pause truck animation');
  expect(vehicle.querySelectorAll('image')).toHaveLength(1);
 });
 it('keeps the road low in the map and the truck lane on the road straight', () => {
  expect(ROAD.top+ROAD.height).toBeLessThan(STAGE.height);
  expect(ROAD.top).toBeGreaterThan(STAGE.height*0.6);
  expect(TRUCK_RUN.y).toBeGreaterThan(ROAD.top);
  expect(TRUCK_RUN.y).toBeLessThan(ROAD.top+ROAD.height);
  expect(TRUCK_RUN.from).toBeGreaterThan(ROAD.left);
  expect(TRUCK_RUN.to).toBeLessThan(ROAD.left+ROAD.width);
 });
 it('keeps the truck on the straight at constant speed, level and centred on the lane', () => {
  let previous=truckRun(0,TRUCK_RUN,TRUCK_SCALE);
  for (let t = 100; t < 60000; t += 100) {
   const now=truckRun(t,TRUCK_RUN,TRUCK_SCALE);
   expect(now.y).toBe(TRUCK_RUN.y);
   expect(now.x).toBeGreaterThanOrEqual(TRUCK_RUN.from);
   expect(now.x).toBeLessThanOrEqual(TRUCK_RUN.to);
   if (now.x > previous.x) expect(now.x-previous.x).toBeCloseTo(3*TRUCK_SCALE);
   previous=now;
  }
 });
 it('restarts each lap only while fully faded out, so the truck never visibly jumps', () => {
  let previous=truckRun(0,TRUCK_RUN,TRUCK_SCALE);
  let laps=0;
  for (let t = 16; t < 60000; t += 16) {
   const now=truckRun(t,TRUCK_RUN,TRUCK_SCALE);
   if (now.x < previous.x) { laps++; expect(previous.opacity).toBeLessThan(.03); expect(now.opacity).toBeLessThan(.03); }
   else expect(Math.abs(now.opacity-previous.opacity)).toBeLessThan(.03);
   previous=now;
  }
  expect(laps).toBeGreaterThan(1);
  expect(truckRun(0,TRUCK_RUN,TRUCK_SCALE).opacity).toBe(1);
 });
});

const repairById = (id: string) => { const found=repairs.find(c => c.id === id); if (!found) throw new Error(`no repair ${id}`); return found; };
const p25 = (id: string) => repairById(id).batches.filter(b => b.part === 'LM-P25-IN');
describe('Inventory components and repair cases', () => {
 it('breaks every category down into individual components that add up to the dashboard figures', () => {
  for (const c of categories) expect(stockTotals(parts.filter(p => p.category === c.name),'client').total).toBe(c.quantity);
  expect(stockTotals(parts,'client')).toEqual({total:1794,available:1482,faulty:312});
  expect(stockTotals(parts,'warehouse')).toEqual({total:4626,available:4214,faulty:412});
  expect(stockTotals(parts,'all')).toEqual({total:6420,available:5696,faulty:724});
 });
 it('finds components by part number, name or category, ignoring case and surrounding spaces', () => {
  expect(searchParts(parts,' LM-P25-IN ').map(p => p.no)).toEqual(['LM-P25-IN']);
  expect(searchParts(parts,'receiving card').map(p => p.no)).toEqual(['RC-A8']);
  expect(searchParts(parts,'power systems').map(p => p.no)).toEqual(['PS-5V40','PS-5V60','PD-BOX','SP-220']);
  expect(searchParts(parts,'not a real component')).toEqual([]);
 });
 it('shows separate location quantities in All Location without double-counting stock', () => {
  const module = parts.find(p => p.no === 'LM-P25-IN');
  if (!module) throw new Error('missing sample');
  expect(inventoryRows(module, 'all')).toEqual([
   {location:'client',label:'Client Site',total:320,available:262,faulty:58},
   {location:'warehouse',label:'Warehouse',total:860,available:790,faulty:70},
  ]);
  for (const item of parts) {
   const rows = inventoryRows(item, 'all');
   expect(rows.reduce((sum, row) => sum + row.total, 0)).toBe(stock(item, 'all').total);
   expect(inventoryRows(item, 'client').map(row => row.location)).toEqual(['client']);
   expect(inventoryRows(item, 'warehouse').map(row => row.location)).toEqual(['warehouse']);
  }
 });
 it('lets one Repair ID hold several components whose batches finish separately', () => {
  const c=repairById('REP-2431');
  expect([...new Set(c.batches.map(b => b.part))]).toEqual(['LM-P25-IN','HB-75']);
  expect(repairTotals([c])).toEqual({received:68,underRepair:22,completed:40,notRepairable:6});
  expect(p25('REP-2431').map(r => [r.quantity,r.sent,r.closed,r.result])).toEqual([
   [20,'2025-12-21','2025-12-28','Repair Completed'],
   [20,'2025-12-21','2026-01-03','Repair Completed'],
   [12,'2025-12-26',null,'Under Repair'],
   [6,'2025-12-21','2026-01-02','Not Repairable'],
  ]);
 });
 it('gives every batch and every unit its own ID', () => {
  const batches = allBatches(repairs);
  expect(new Set(batches.map(b => b.id)).size).toBe(batches.length);
  for (const b of batches) { expect(b.id).toMatch(/^BT-\d{4}$/); expect(b.units).toHaveLength(b.quantity); }
  const ids = batches.flatMap(b => b.units.map(u => u.id));
  expect(new Set(ids).size).toBe(522);
  expect(new Set(repairs.map(r => r.id)).size).toBe(repairs.length);
 });
 it('gives a module code only after its repair is completed', () => {
  for (const b of allBatches(repairs)) if (b.result !== 'Repair Completed') expect(b.units.every(u => u.code === null)).toBe(true);
  expect(p25('REP-2431')[0]?.units.every(u => Boolean(u.code))).toBe(true);
 });
 it('records a sent date for every batch, and a finish date exactly when it is completed or declared not repairable', () => {
  for (const r of allBatches(repairs)) {
   expect(r.sent).toMatch(/^\d{4}-\d{2}-\d{2}$/);
   if (r.result === 'Under Repair') expect(r.closed).toBeNull();
   else { expect(r.closed).toMatch(/^\d{4}-\d{2}-\d{2}$/); expect((r.closed ?? '') >= r.sent).toBe(true); }
  }
 });
 it('reconciles all quantities with the dashboard figures', () => {
  expect(repairTotals(repairs)).toEqual({received:522,underRepair:312,completed:175,notRepairable:35});
  expect(inTransitUnits(repairs)).toBe(56);
 });
 it('counts only units still under repair as unavailable: repaired units are usable again and not-repairable units are written off', () => {
  const module=parts.find(p => p.no === 'LM-P25-IN');
  expect(module && stock(module,'client')).toEqual({total:320,available:262,faulty:58});
  const batch=p25('REP-2431')[2];
  if (!batch || !module) throw new Error('missing sample');
  const before={...batch};
  Object.assign(batch,{result:'Repair Completed',closed:'2026-01-05'});
  try { expect(stock(module,'client')).toEqual({total:320,available:274,faulty:46}); }
  finally { Object.assign(batch,before); }
 });
 it('keeps a repair open until its last unit is completed or declared not repairable, then moves it to repair history', () => {
  const c=repairById('REP-2430');
  expect(isOpenRepair(c)).toBe(true);
  const open=c.batches.filter(b => b.result === 'Under Repair');
  const before=open.map(b => ({...b}));
  for (const b of open) Object.assign(b,{result:'Not Repairable',closed:'2026-01-05'});
  try { expect(isOpenRepair(c)).toBe(false); expect(c.id).toBe('REP-2430'); expect(c.batches).toHaveLength(3); }
  finally { open.forEach((b,i) => Object.assign(b,before[i])); }
  expect(isOpenRepair(repairById('REP-2341'))).toBe(false);
 });
});

describe('Movement history activity categories', () => {
 it('records at least one activity in every category, and every activity belongs to one', () => {
  for (const c of activityCategories) expect(activityCount(c.key), c.label).toBeGreaterThan(0);
  expect(activityCategories.reduce((n, c) => n + activityCount(c.key), 0)).toBe(activityLog.length);
 });
 it('names the location a completed repair was sent to', () => {
  const done = activityLog.filter(a => a.category === 'repaired');
  for (const a of done) { expect(a.from).toBe('Repair Centre'); expect(['Client Site', 'Warehouse']).toContain(a.to); expect(activityRoute(a)).toBe(`Repair Centre → ${a.to}`); }
 });
 it('says how many units were replaced, what they were, and which Module ID was replaced by which spare', () => {
  for (const a of activityLog.filter(x => x.category === 'replaced')) {
   expect(a.quantity).toBeGreaterThan(0); expect(parts.some(p => p.no === a.part)).toBe(true); expect(a.detail).toContain(String(a.quantity));
   expect(a.units).toHaveLength(a.quantity);
   expect(a.units.every(u => u.replacedBy && u.replacedBy !== u.id)).toBe(true);
  }
 });
 it('gives every activity its own Activity ID', () => {
  expect(new Set(activityLog.map(a => a.id)).size).toBe(activityLog.length);
  expect(activityLog.every(a => /^ACT-\d{4}$/.test(a.id))).toBe(true);
 });
 it('shows a Repair ID and Module IDs on Sent for Repair, and also a Batch ID on Repair Completed and Not Repairable', () => {
  for (const a of activityLog.filter(x => x.category === 'sent')) { expect(repairs.some(r => r.id === a.repair)).toBe(true); expect(a.batch).toBeNull(); expect(a.units).toHaveLength(a.quantity); }
  for (const a of activityLog.filter(x => x.category === 'repaired' || x.category === 'not-repairable')) {
   const batch = allBatches(repairs).find(b => b.id === a.batch);
   expect(batch?.units.map(u => u.id)).toEqual(a.units.map(u => u.id));
   expect(repairs.find(r => r.id === a.repair)?.batches).toContain(batch);
  }
 });
 it('keeps Movement History in step with Repair Tracking: every unit sent, completed or written off is recorded once', () => {
  const units = (key: string) => activityLog.filter(a => a.category === key).reduce((n, a) => n + a.quantity, 0);
  expect(units('sent')).toBe(522); expect(units('replaced')).toBe(522);
  expect(units('repaired')).toBe(175); expect(units('not-repairable')).toBe(35);
 });
});

describe('Units that could not be fixed', () => {
 it('are called "Not Repairable" everywhere, never "Total Lost"', () => {
  const category = activityCategories.find(c => c.key === 'not-repairable');
  expect(category?.label).toBe('Not Repairable');
  expect(activityCount('not-repairable')).toBe(8);
  expect(activityCategories.some(c => /total lost|beyond repair|repair failed/i.test(c.label))).toBe(false);
  expect([...new Set(allBatches(repairs).map(r => r.result))].sort())
   .toEqual(['Not Repairable', 'Repair Completed', 'Under Repair']);
 });
});
