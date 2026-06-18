import { checkFile } from '../lint-tenant-isolation';

describe('Tenant Isolation Linter', () => {
  it('passes on legit select with agencyId', () => {
    const code = `
      const result = await db.select().from(clients).where(eq(clients.agency_id, agencyId));
    `;
    const hasError = checkFile('dummy.ts', code);
    expect(hasError).toBe(false);
  });

  it('passes on legit select with bypass+reason', () => {
    const code = `
      /* tenant-bypass: checking global stats */
      const result = await db.select().from(clients);
    `;
    const hasError = checkFile('dummy.ts', code);
    expect(hasError).toBe(false);
  });

  it('fails on illegit select (no agencyId no bypass)', () => {
    const code = `
      const result = await db.select().from(clients);
    `;
    // Should capture console.error internally in the script
    const hasError = checkFile('dummy.ts', code);
    expect(hasError).toBe(true);
  });

  it('fails on bypass without reason', () => {
    const code = `
      /* tenant-bypass: */
      const result = await db.select().from(clients);
    `;
    const hasError = checkFile('dummy.ts', code);
    expect(hasError).toBe(true);
  });

  it('passes on update legit', () => {
    const code = `
      await db.update(clients).set({ name: 'foo' }).where(eq(clients.agency_id, agencyId));
    `;
    const hasError = checkFile('dummy.ts', code);
    expect(hasError).toBe(false);
  });

  it('fails on delete illegit', () => {
    const code = `
      await db.delete(clients).where(eq(clients.id, 123));
    `;
    const hasError = checkFile('dummy.ts', code);
    expect(hasError).toBe(true);
  });
});
