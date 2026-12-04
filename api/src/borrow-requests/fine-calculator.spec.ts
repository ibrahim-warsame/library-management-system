import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('charges nothing for an on-time return', () => {
    expect(
      calculateFine(new Date('2026-12-10T12:00:00Z'), new Date('2026-12-10T12:00:00Z'), 2),
    ).toBe(0);
  });

  it('charges for each started late day', () => {
    expect(
      calculateFine(new Date('2026-12-10T12:00:00Z'), new Date('2026-12-11T13:00:00Z'), 2),
    ).toBe(4);
  });
});
