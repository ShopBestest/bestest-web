// Response-text formatting found while exercising the Worker under wrangler dev (2026-11-04).
import { describe, expect, it } from 'vitest';
import fixture from './fixture.json';
import { normalizeFeed, searchCars } from '../src/inventory.js';
import { displayName, formatCar, formatSearch } from '../src/mcp.js';
import { linkTagFor, tagLinks } from '../src/mcp.js';

const SITE = 'https://shopbestest.com';
const cars = normalizeFeed(fixture);

describe('displayName', () => {
  it('does not repeat words the title already ends with', () => {
    expect(displayName('2023 Toyota RAV4 Hybrid', 'Hybrid XLE')).toBe('2023 Toyota RAV4 Hybrid XLE');
    expect(displayName('2022 Toyota RAV4 XLE', 'XLE')).toBe('2022 Toyota RAV4 XLE');
    expect(displayName('2023 Toyota RAV4 Prime', 'prime SE')).toBe('2023 Toyota RAV4 Prime SE');
  });
  it('appends the trim when there is no overlap, and handles a blank trim', () => {
    expect(displayName('2021 Honda CR-V', 'EX-L')).toBe('2021 Honda CR-V EX-L');
    expect(displayName('2021 Honda CR-V', '')).toBe('2021 Honda CR-V');
  });
});

describe('response text', () => {
  it('uses "qualifies" for a single result and "qualify" otherwise', () => {
    const one = formatSearch(SITE, searchCars(cars, { powertrain: 'hybrid' }), 'hybrid');
    expect(one).toMatch(/^1 screened car qualifies for: hybrid/);
    const many = formatSearch(SITE, searchCars(cars, { segment: 'Compact SUV' }), 'Compact SUV');
    expect(many).toMatch(/^5 screened cars qualify for/);
  });
  it('renders the hybrid RAV4 without a doubled "Hybrid"', () => {
    const car = cars.find((c) => c.id === '1002')!;
    expect(formatCar(SITE, car).split('\n')[0]).toBe('2023 Toyota RAV4 Hybrid XLE');
    expect(formatSearch(SITE, searchCars(cars, { powertrain: 'hybrid' }), 'hybrid')).not.toMatch(/Hybrid Hybrid/);
  });
});

describe('tagLinks', () => {
  const site = 'https://shopbestest.com';
  it('appends the tag, keeps punctuation, hash and existing queries, never doubles', () => {
    const tag = 'bst_src=claude_connector';
    expect(tagLinks('See https://shopbestest.com/best-used/nissan-rogue.', site, tag)).toBe('See https://shopbestest.com/best-used/nissan-rogue?bst_src=claude_connector.');
    expect(tagLinks('https://shopbestest.com/used/a?x=1#p', site, tag)).toBe('https://shopbestest.com/used/a?x=1&bst_src=claude_connector#p');
    expect(tagLinks('https://shopbestest.com/used/a?bst_src=x', site, tag)).toBe('https://shopbestest.com/used/a?bst_src=x');
    expect(tagLinks('photo https://res.cloudinary.com/x.jpg', site, tag)).toBe('photo https://res.cloudinary.com/x.jpg');
    expect(tagLinks({ site, url: site + '/used/a' }, site, tag)).toEqual({ site, url: site + '/used/a?bst_src=claude_connector' });
    expect(tagLinks('https://shopbestest.com/used/a', site, undefined)).toBe('https://shopbestest.com/used/a');
  });
  it('names the caller from its User-Agent', () => {
    expect(linkTagFor('Claude-User')).toBe('bst_src=claude_connector');
    expect(linkTagFor('Mozilla/5.0 (compatible; Claude-User/1.0; +Claude-User@anthropic.com)')).toBe('bst_src=claude_connector');
    expect(linkTagFor('openai-mcp/1.0.0')).toBe('bst_src=chatgpt_connector');
    expect(linkTagFor(null)).toBe('bst_src=mcp_connector');
  });
});
