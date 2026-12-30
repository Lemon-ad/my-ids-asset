import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentSummary } from '@/components/component-summary';
import { PartsMap, deliveryPosition, connectedRoadPath } from '@/components/parts-map';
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

describe('Single-truck open-road movement', () => {
 it('renders exactly one truck on the supplied open road', () => {
  render(<PartsMap/>);
  expect(screen.getAllByTestId('delivery-truck')).toHaveLength(1);
  const vehicle=screen.getByTestId('delivery-truck');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Play truck animation');
  fireEvent.keyDown(vehicle,{key:'Enter'});
  expect(vehicle).toHaveAttribute('aria-label','Pause truck animation');
  expect(screen.getByRole('img', { name: 'Illuminated logistics road with one IDS delivery truck' }).querySelector('#delivery-path')).toHaveAttribute('d', connectedRoadPath({x:235,y:200},{x:540,y:175},{x:765,y:200}));
 });
 it('stops at either end and returns continuously without teleporting', () => {
  expect(deliveryPosition(0).progress).toBe(0);
  expect(deliveryPosition(11000).progress).toBeCloseTo(.5);
  expect(deliveryPosition(22000).progress).toBe(1);
  expect(deliveryPosition(23999).progress).toBe(1);
  expect(deliveryPosition(24000)).toEqual({ progress: 1, returning: true });
  expect(deliveryPosition(35000).progress).toBeCloseTo(.5);
  expect(deliveryPosition(46000).progress).toBe(0);
  expect(deliveryPosition(48000).progress).toBe(0);
  for (let t = 0; t < 96000; t += 100) {
   const current = deliveryPosition(t).progress;
   expect(current).toBeGreaterThanOrEqual(0);
   expect(current).toBeLessThanOrEqual(1);
   expect(Math.abs(deliveryPosition(t + 100).progress - current)).toBeLessThan(.008);
  }
 });
});

it('constructs one continuous road through all three platform access coordinates', () => {
 const path=connectedRoadPath({x:220,y:180},{x:550,y:165},{x:790,y:185});
 expect(path).toMatch(/^M 220 180 C/);
 expect(path).toContain('550 165 C 592 165');
 expect(path).toMatch(/790 185$/);
 expect(path.match(/M /g)).toHaveLength(1);
 expect(path).not.toContain(' L ');
});
