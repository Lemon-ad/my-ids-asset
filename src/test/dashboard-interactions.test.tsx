import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentSummary } from '@/components/component-summary';
import { PartsMap, loopProgress, roadNetwork, truckHeading } from '@/components/parts-map';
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
 const anchors={client:{x:252,y:171.5},warehouse:{x:560,y:157},repair:{x:765,y:178},floor:203};
 it('renders exactly one truck on one closed loop path, paused and resumed from the truck itself', () => {
  render(<PartsMap/>);
  expect(screen.getAllByTestId('delivery-truck')).toHaveLength(1);
  const vehicle=screen.getByTestId('delivery-truck');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Play truck animation');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Pause truck animation');
  const path=screen.getByRole('img', { name: 'Illuminated logistics loop road with one IDS delivery truck' }).querySelector('#delivery-path')?.getAttribute('d') ?? '';
  expect(path).toBe(roadNetwork(anchors,285).loop);
 });
 it('builds a closed rounded-rectangle loop of constant width in front of the platforms', () => {
  const road=roadNetwork(anchors,285);
  expect(road.loop.match(/M /g)).toHaveLength(1);
  expect(road.loop).toMatch(/ Z$/);
  expect(road.loop.match(/ A /g)).toHaveLength(4);
  expect(road.loop).not.toMatch(/[CQL] /);
  expect(road.radius).toBeGreaterThan(road.width);
  expect(road.backY-road.width*0.66/2).toBeGreaterThan(anchors.floor);
  expect(road.left).toBeLessThan(anchors.client.x);
  expect(road.right).toBeGreaterThan(anchors.repair.x);
 });
 it('joins three access branches from the loop to each platform access point', () => {
  const road=roadNetwork(anchors,285);
  expect(road.branches).toHaveLength(3);
  [anchors.client,anchors.warehouse,anchors.repair].forEach((point,index)=>{
   const branch=road.branches[index];
   expect(branch?.x).toBe(point.x);
   expect(road.backY-(branch?.length ?? 0)*0.66).toBeCloseTo(point.y);
   expect((branch?.x ?? 0)-(branch?.fillet ?? 0)).toBeGreaterThanOrEqual(road.left+road.radius);
   expect((branch?.x ?? 0)+(branch?.fillet ?? 0)).toBeLessThanOrEqual(road.right-road.radius);
  });
 });
 it('circulates at constant speed and wraps at the same point without teleporting', () => {
  expect(loopProgress(0)).toBe(0);
  expect(loopProgress(10000)).toBeCloseTo(.25);
  expect(loopProgress(40000)).toBe(0);
  for (let t = 0; t < 39900; t += 100) expect(loopProgress(t + 100) - loopProgress(t)).toBeCloseTo(.0025);
 });
 it('turns the truck to face its direction of travel', () => {
  expect(truckHeading(1,0)).toBe(0);
  expect(truckHeading(0,1)).toBe(2);
  expect(truckHeading(-1,0)).toBe(4);
  expect(truckHeading(0,-1)).toBe(6);
  expect(truckHeading(1,-1)).toBe(7);
 });
});
