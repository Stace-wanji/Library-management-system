import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const ratePerDay = 2.0;

  it('returns 0 when returned early', () => {
    const dueDate = new Date('2026-05-15T23:59:59Z');
    const returnDate = new Date('2026-05-12T10:00:00Z');
    expect(calculateFine(dueDate, returnDate, ratePerDay)).toBe(0);
  });

  it('returns 0 when returned on the exact due date regardless of time', () => {
    const dueDate = new Date('2026-05-15T09:00:00Z');
    const returnDate = new Date('2026-05-15T22:30:00Z');
    expect(calculateFine(dueDate, returnDate, ratePerDay)).toBe(0);
  });

  it('calculates the exact fine when returned 1 day late', () => {
    const dueDate = new Date('2026-05-15T17:00:00Z');
    const returnDate = new Date('2026-05-16T08:00:00Z');
    expect(calculateFine(dueDate, returnDate, ratePerDay)).toBe(2.0);
  });

  it('calculates multi-day late fines accurately with fractional rates', () => {
    const dueDate = new Date('2026-05-01T00:00:00Z');
    const returnDate = new Date('2026-05-06T12:00:00Z'); // 5 days late
    expect(calculateFine(dueDate, returnDate, 1.25)).toBe(6.25);
  });

  it('throws an error for negative rates or invalid dates', () => {
    expect(() =>
      calculateFine('2026-05-01', '2026-05-05', -1),
    ).toThrow('Fine rate per day cannot be negative');

    expect(() =>
      calculateFine('invalid-date', '2026-05-05', 1),
    ).toThrow('Invalid date provided to calculateFine');
  });
});
