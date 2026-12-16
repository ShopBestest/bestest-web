// What Bestest checks on every listed car, and what it does not know. Wording follows
// shopbestest.com/methodology and the curation list's own disclaimer (approved by Jason 2026-12-03; change only with his go).
// Live numbers (cars, dealers, model years) come from the inventory at call time.
import type { Car } from './inventory.js';

export interface CriteriaFacts {
  cars: number;
  dealers: number;
  min_year: number | null;
  max_year: number | null;
}

export function criteriaFacts(cars: Car[]): CriteriaFacts {
  const years = cars.map((c) => c.year).filter((y) => y > 0);
  return {
    cars: cars.length,
    dealers: new Set(cars.map((c) => c.dealer).filter(Boolean)).size,
    min_year: years.length ? Math.min(...years) : null,
    max_year: years.length ? Math.max(...years) : null
  };
}

export const CHECKS = [
  'The model is on Bestest\'s approved list. Bestest judges every model on repair bills (from the rates insurers file with the California Department of Insurance), five-year resale value, IIHS and NHTSA safety ratings, and expert reviews. Fewer than half the models in most segments qualify.',
  'The model year, trim and powertrain are not on Bestest\'s exclusion list. Specific years, trims and powertrains with a known problem are left out even when the model is approved (for example, the gas-only 2022 Hyundai Tucson and the gas Toyota RAV4 LE).',
  'The car is five model years old or newer and shows under 50,000 miles, as the dealer lists it.',
  'The seller is a factory-authorized dealer in Orange County, California: a franchised new-car store or an automaker\'s own store. The store may sell a different brand than the car.',
  'Certified pre-owned is shown only when a dealer franchised for the car\'s own brand lists it as certified.',
  'Listings refresh each morning from dealer inventory feeds. A car missing from the morning refresh leaves the list that day.'
];

export const NOT_CHECKED = [
  'Accident or damage history, title status (salvage, rebuilt, lemon buyback), number of owners, rental or fleet use, and service records. Ask the dealer for a vehicle history report.',
  'The individual car\'s mechanical and cosmetic condition. Bestest is not an inspection; an independent pre-purchase inspection is the way to check it.',
  'Open recalls on the specific car. Check the VIN at nhtsa.gov/recalls or ask the dealer.',
  'The final price. Dealer fees, add-ons, taxes and registration are not included, and a listing price can change during the day.',
  'Factory options and packages beyond the trim name.',
  'Whether the car is still on the lot right now: listings are as of the morning refresh.'
];

export function formatCriteria(siteUrl: string, f: CriteriaFacts, asOf: string | null): string {
  const site = siteUrl.replace(/\/$/, '');
  const years = f.min_year && f.max_year ? ` Model years in stock: ${f.min_year} to ${f.max_year}.` : '';
  return [
    `Bestest's screen, as it applies to the ${f.cars.toLocaleString('en-US')} cars listed now from ${f.dealers} Orange County dealers.${years}${asOf ? ` ${asOf}` : ''}`,
    '',
    'What Bestest checks on every listed car:',
    ...CHECKS.map((c) => `- ${c}`),
    '',
    'What Bestest does not check or know:',
    ...NOT_CHECKED.map((c) => `- ${c}`),
    '',
    'Bestest is not a dealer and does not sell cars; the purchase happens with the dealer. A Bestest screen is a rules-based check at the model, year, trim, powertrain, mileage and dealer level, not a mechanical inspection, history report or warranty of a specific car.',
    `Methodology: ${site}/methodology`,
    `Every model Bestest lists or leaves out, with its rules and reasons: https://bestest-inventory-feed.sweet-paper-5a21.workers.dev/?curation`
  ].join('\n');
}
