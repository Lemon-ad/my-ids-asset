import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentSummary } from '@/components/component-summary';
import { categories } from '@/components/component-summary';
import { parts, repairs, repairHistory, underRepair, quantityOf, stock, stockTotals } from '@/components/dashboard-data';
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

describe('Inventory components and repair jobs', () => {
 it('breaks every category down into individual components that add up to the dashboard figures', () => {
  for (const c of categories) expect(stockTotals(parts.filter(p => p.category === c.name),'client').total).toBe(c.quantity);
  expect(stockTotals(parts,'client')).toEqual({total:1794,available:1482,faulty:312});
  expect(stockTotals(parts,'warehouse')).toEqual({total:4626,available:4214,faulty:412});
 });
 it('lists exactly what is under repair, and counts those units as unavailable at the client site', () => {
  expect(quantityOf(underRepair())).toBe(312);
  const module=parts.find(p => p.no === 'LM-P25-IN');
  expect(module && stock(module,'client')).toEqual({total:320,available:262,faulty:58});
 });
 it('moves a job out of the under-repair list and into repair history once it is completed', () => {
  expect(underRepair().some(r => r.stage === 'Completed')).toBe(false);
  expect(repairHistory().every(r => r.stage === 'Completed')).toBe(true);
  expect(quantityOf(repairHistory().filter(r => r.delivery === 'In transit to site'))).toBe(56);
  const first=underRepair()[0];
  if (!first) throw new Error('no active repair job');
  const before=first.stage;
  first.stage='Completed';
  try {
   expect(underRepair()).not.toContain(first);
   expect(repairHistory()).toContain(first);
   expect(underRepair().length+repairHistory().length).toBe(repairs.length);
  } finally { first.stage=before; }
 });
});
