import { describe, expect, it } from 'vitest';
import { activityLog, allBatches, repairs, searchActivities, searchRepairs } from '@/components/dashboard-data';

const ids = (query: string) => searchRepairs(repairs, query).map(r => r.id);
const batch = (repairId: string, index: number) => {
  const found = repairs.find(r => r.id === repairId)?.batches[index];
  if (!found) throw new Error('Missing batch');
  return found;
};
describe('Activity and repair searches', () => {
  it('finds activity names, part names, part numbers and Repair IDs', () => {
    expect(searchActivities(activityLog, 'Parts Replaced').every(a => a.category === 'replaced')).toBe(true);
    expect(searchActivities(activityLog, 'LED Module P2.5 Indoor').length).toBeGreaterThan(0);
    expect(searchActivities(activityLog, 'PS-5V60').every(a => a.part === 'PS-5V60')).toBe(true);
    expect(searchActivities(activityLog, 'REP-2431').every(a => a.repair === 'REP-2431')).toBe(true);
    expect(searchActivities(activityLog, 'REP-2431').map(a => a.category).sort()).toEqual(['not-repairable', 'repaired', 'repaired', 'replaced', 'replaced', 'replaced', 'sent', 'sent', 'sent']);
    expect(searchActivities(activityLog, 'no such activity')).toEqual([]);
  });
  it('finds one activity by its Activity ID', () => {
    const a = activityLog[5];
    expect(a && searchActivities(activityLog, a.id)).toEqual([a]);
  });
  it('searches dates in ISO, day/month/year and readable formats', () => {
    for (const query of ['2026-01-03', '03/01/2026', 'Jan 3 2026']) {
      expect(searchActivities(activityLog, query)).toHaveLength(1);
      expect(ids(query)).toEqual(['REP-2431']);
    }
    expect(ids('21/12/2025')).toContain('REP-2431');
  });
  it('finds a batch by its Batch ID in both searches', () => {
    const completed = batch('REP-2431', 1);
    expect(ids(completed.id)).toEqual(['REP-2431']);
    const found = searchActivities(activityLog, completed.id);
    expect(found).toHaveLength(1);
    expect(found[0]?.category).toBe('repaired');
    expect(found[0]?.batch).toBe(completed.id);
    expect(new Set(allBatches(repairs).map(b => ids(b.id).length))).toEqual(new Set([1]));
  });
  it('finds the same individual module by Module ID or module code in repair tracking and its activities', () => {
    const unit = batch('REP-2431', 1).units[0];
    if (!unit?.code) throw new Error('Missing module code');
    expect(ids(unit.id)).toEqual(['REP-2431']);
    expect(ids(unit.code)).toEqual(['REP-2431']);
    expect(searchActivities(activityLog, unit.id).map(a => a.category).sort()).toEqual(['repaired', 'replaced', 'sent']);
    expect(searchActivities(activityLog, unit.code).map(a => a.category)).toEqual(['repaired']);
  });
  it('finds a replacement by the Module ID of the spare that was fitted', () => {
    const spare = activityLog.find(a => a.category === 'replaced')?.units[0]?.replacedBy;
    if (!spare) throw new Error('Missing spare');
    expect(searchActivities(activityLog, spare).map(a => a.category)).toEqual(['replaced']);
  });
  it('combines the selected category with the search', () => {
    const code = batch('REP-2431', 1).units[0]?.code ?? '';
    expect(searchActivities(activityLog.filter(a => a.category === 'sent'), code)).toEqual([]);
    expect(searchActivities(activityLog.filter(a => a.category === 'repaired'), ' LM-P25-IN REP-2431 ')).toHaveLength(2);
  });
});
