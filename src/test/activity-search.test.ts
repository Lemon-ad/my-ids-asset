import { describe, expect, it } from 'vitest';
import { activityLog, activityBatches, repairCases, repairUnits, searchActivities, searchRepairCases } from '@/components/dashboard-data';

describe('Activity and repair searches', () => {
  it('finds activity names, part names, part IDs and repair codes', () => {
    expect(searchActivities(activityLog, 'Parts Replaced')).toHaveLength(4);
    expect(searchActivities(activityLog, 'LED Module P2.5 Indoor').length).toBeGreaterThan(0);
    expect(searchActivities(activityLog, 'LM-P25-IN').every(a => a.part === 'LM-P25-IN')).toBe(true);
    expect(searchActivities(activityLog, 'RC-2431')).toHaveLength(3);
    expect(searchActivities(activityLog, 'no such activity')).toEqual([]);
  });
  it('searches dates in ISO, day/month/year and readable formats', () => {
    for (const query of ['2026-01-03', '03/01/2026', 'Jan 3 2026']) {
      expect(searchActivities(activityLog, query)).toHaveLength(1);
      expect(searchRepairCases(repairCases, query).map(c => c.id)).toEqual(['RC-2431']);
    }
    expect(searchRepairCases(repairCases, '21/12/2025').map(c => c.id)).toContain('RC-2431');
  });
  it('finds batch IDs and case-qualified batch IDs', () => {
    expect(searchRepairCases(repairCases, 'RC-2431-B2').map(c => c.id)).toEqual(['RC-2431']);
    expect(searchRepairCases(repairCases, 'B4').map(c => c.id)).toEqual(['RC-2431']);
  });
  it('keeps each original ID stable and gives repaired modules a separate code only', () => {
    const c = repairCases.find(c => c.id === 'RC-2431');
    if (!c) throw new Error('Missing case');
    const ids = c.records.flatMap(r => repairUnits(c, r).map(u => u.id));
    expect(new Set(ids).size).toBe(58);
    for (const r of c.records) {
      expect(repairUnits(c, r)).toHaveLength(r.quantity);
      expect(repairUnits(c, r).every(u => r.result === 'Repaired' ? Boolean(u.code) : u.code === null)).toBe(true);
    }
    const r = c.records[0];
    if (!r) throw new Error('Missing batch');
    const before = repairUnits(c, r).map(u => u.id);
    expect(repairUnits(c, { ...r, result: 'In Repair' }).map(u => u.id)).toEqual(before);
  });
  it('finds the same individual module in repair tracking and its completion activity', () => {
    for (const query of ['DEMO-MID-2431-B2-001', 'Riverside blue 2431 001']) {
      expect(searchRepairCases(repairCases, query).map(c => c.id)).toEqual(['RC-2431']);
      const found = searchActivities(activityLog, query);
      expect(found).toHaveLength(1);
      expect(found[0]?.category).toBe('repaired');
      expect(found[0] && activityBatches(found[0])[0]?.units).toHaveLength(20);
    }
  });
  it('combines the selected category with the search', () => {
    expect(activityLog.filter(a => a.category === 'sent').flatMap(activityBatches).flatMap(b => b.units).every(u => u.code === null)).toBe(true);
    expect(searchActivities(activityLog.filter(a => a.category === 'sent'), 'Riverside blue 2431 001')).toEqual([]);
    expect(searchActivities(activityLog.filter(a => a.category === 'repaired'), ' LM-P25-IN RC-2431 ')).toHaveLength(1);
  });
});