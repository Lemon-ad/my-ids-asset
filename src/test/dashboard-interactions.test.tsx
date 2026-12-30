import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentSummary } from '@/components/component-summary';
import { PartsMap, roadNetwork, truckRun } from '@/components/parts-map';
vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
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
 it('supports tap-to-reveal and tap-again dismissal of building details', () => {
  render(<PartsMap/>);
  const button=screen.getByRole('button',{name:'Explore Warehouse'});
  fireEvent.click(button);
  expect(screen.getByRole('status',{name:'Warehouse inventory'})).toHaveTextContent('4,214');
  fireEvent.click(button);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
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

describe('Loop road and single-truck circulation', () => {
 const anchors={client:{x:266,y:156.5},warehouse:{x:500,y:190},repair:{x:737,y:161}};
 it('renders exactly one fixed truck view on the reference road, paused and resumed from the truck itself', () => {
  render(<PartsMap/>);
  expect(screen.getAllByTestId('delivery-truck')).toHaveLength(1);
  const vehicle=screen.getByTestId('delivery-truck');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Play truck animation');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Pause truck animation');
  expect(vehicle.querySelectorAll('image')).toHaveLength(1);
  const path=screen.getByRole('img', { name: 'Illuminated logistics loop road with one IDS delivery truck' }).querySelector('#road-loop')?.getAttribute('d') ?? '';
  expect(path).toBe(roadNetwork(anchors,285).loop);
 });
 it('builds the reference road as one wide shallow U with two smooth bends, no side branches and no return lane', () => {
  const road=roadNetwork(anchors,285);
  expect(road).not.toHaveProperty('branchPaths');
  expect(road.loop.match(/M /g)).toHaveLength(1);
  expect(road.loop).not.toMatch(/Z| V /);
  expect(road.loop.match(/ C /g)).toHaveLength(2);
  expect(road.loop.match(/ H /g)).toHaveLength(1);
  expect(road.band).toBeGreaterThanOrEqual(24);
  expect(road.radius).toBeGreaterThan(road.width);
  expect(road.run.to-road.run.from).toBeGreaterThan((road.right-road.left)*0.6);
 });
 it('starts inside the Client Site platform, runs along the Warehouse front edge and ends inside the Repair Centre platform', () => {
  const road=roadNetwork(anchors,285);
  const numbers=road.loop.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  expect(numbers[0]).toBe(anchors.client.x);
  expect(road.backY+(numbers[1] ?? 0)*0.66).toBeCloseTo(anchors.client.y,1);
  expect(numbers.at(-2)).toBe(anchors.repair.x);
  expect(road.backY+(numbers.at(-1) ?? 0)*0.66).toBeCloseTo(anchors.repair.y,1);
  expect(road.run.y-road.band/2).toBeCloseTo(anchors.warehouse.y,1);
  expect(road.run.y).toBeGreaterThan(Math.max(anchors.client.y,anchors.repair.y)+road.band);
  expect(road.run.y+road.band/2+road.slab).toBeLessThan(285);
 });
 it('keeps the truck on the front straight at constant speed, level and centred on the lane', () => {
  const road=roadNetwork(anchors,285);
  let previous=truckRun(0,road.run,road.truckScale);
  for (let t = 100; t < 60000; t += 100) {
   const now=truckRun(t,road.run,road.truckScale);
   expect(now.y).toBe(road.run.y);
   expect(now.x).toBeGreaterThanOrEqual(road.left+road.radius);
   expect(now.x).toBeLessThanOrEqual(road.right-road.radius);
   if (now.x > previous.x) expect(now.x-previous.x).toBeCloseTo(3*road.truckScale);
   previous=now;
  }
 });
 it('restarts each lap only while fully faded out, so the truck never visibly jumps', () => {
  const road=roadNetwork(anchors,285);
  let previous=truckRun(0,road.run,road.truckScale);
  let laps=0;
  for (let t = 16; t < 60000; t += 16) {
   const now=truckRun(t,road.run,road.truckScale);
   if (now.x < previous.x) { laps++; expect(previous.opacity).toBeLessThan(.03); expect(now.opacity).toBeLessThan(.03); }
   else expect(Math.abs(now.opacity-previous.opacity)).toBeLessThan(.03);
   previous=now;
  }
  expect(laps).toBeGreaterThan(1);
  expect(truckRun(0,road.run,road.truckScale).opacity).toBe(1);
 });
});
