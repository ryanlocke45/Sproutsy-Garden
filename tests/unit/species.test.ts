import { describe, expect, it } from 'vitest';
import { SPECIES, SPECIES_GROUPS, defaultPictureFor, displayName, groupPicture, searchSpecies, speciesById } from '../../src/data/species';
import { plant } from './factories';

describe('species list', () => {
  it('searchSpecies("pothos") returns epipremnum-aureum first', () => {
    expect(searchSpecies('pothos')[0]?.id).toBe('epipremnum-aureum');
  });

  it('searchSpecies("MONSTERA") finds monstera-deliciosa (case-insensitive)', () => {
    expect(searchSpecies('MONSTERA').map((s) => s.id)).toContain('monstera-deliciosa');
  });

  it('every id is unique, every species has a valid group, and the list is the 184 in-scope catalogue entries', () => {
    const ids = SPECIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(SPECIES).toHaveLength(184);
    for (const s of SPECIES) {
      expect(SPECIES_GROUPS, s.id).toContain(s.group);
      expect(s.id, 'lowercase, hyphenated').toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(s.common.trim(), s.id).not.toBe('');
      expect(s.scientific.trim(), s.id).not.toBe('');
    }
  });

  it('takes the 2026-12-04 correction: string of bananas is senecio-radicans, "Senecio radicans"', () => {
    expect(speciesById('curio-radicans')).toBeUndefined();
    expect(speciesById('senecio-radicans')?.scientific).toBe('Senecio radicans');
  });

  it('finds a plant by one of its other names (from the catalogue, never invented)', () => {
    expect(searchSpecies('Yucca elephantipes')[0]?.id).toBe('yucca-gigantea');
    expect(searchSpecies('dypsis')[0]?.id).toBe('chrysalidocarpus-lutescens');
    expect(searchSpecies('Philodendron micans')[0]?.id).toBe('philodendron-hederaceum');
    expect(speciesById('stromanthe-thalia')?.otherNames).toEqual(['Stromanthe sanguinea']);
  });

  it('ignores accents and puts prefix matches first, at most 30 results', () => {
    expect(searchSpecies('PÓTHOS')[0]?.id).toBe('epipremnum-aureum');
    // "Satin pothos" has the word later in its name: it comes after the plant whose name starts with it.
    const pothos = searchSpecies('pothos').map((s) => s.id);
    expect(pothos.indexOf('scindapsus-pictus')).toBeGreaterThan(pothos.indexOf('epipremnum-aureum'));
    expect(searchSpecies('a').length).toBeLessThanOrEqual(30);
    expect(searchSpecies('   ')).toEqual([]);
    expect(searchSpecies('fiddle leaf')[0]?.id).toBe('ficus-lyrata'); // "Fiddle-leaf fig"
    expect(searchSpecies('alocasia mortfontanensis')[0]?.id).toBe('alocasia-mortfontanensis'); // "Alocasia × mortfontanensis"
  });
});

describe('displayName and defaultPictureFor', () => {
  it('uses the nickname, else the species common name, else the custom name', () => {
    expect(displayName(plant({ nickname: 'Fernie', speciesId: 'nephrolepis-exaltata' }))).toBe('Fernie');
    expect(displayName(plant({ speciesId: 'epipremnum-aureum' }))).toBe('Pothos');
    expect(displayName(plant({ customSpecies: 'Grandma’s cutting' }))).toBe('Grandma’s cutting');
    expect(displayName(plant({ nickname: '  ', speciesId: 'epipremnum-aureum' }))).toBe('Pothos');
  });

  it('gives the picture of the species group, or the custom one when there is no species', () => {
    expect(defaultPictureFor(plant({ speciesId: 'epipremnum-aureum' }))).toBe(groupPicture('trailing'));
    expect(defaultPictureFor(plant({ speciesId: 'aloe-vera' }))).toBe(groupPicture('succulents-cacti'));
    expect(defaultPictureFor(plant({ customSpecies: 'Mystery' }))).toBe(groupPicture('custom'));
    expect(defaultPictureFor(plant({ speciesId: 'not-a-species', customSpecies: 'x' }))).toBe(groupPicture('custom'));
    // Nine different pictures, all built into the app as data: URLs, so they show offline with no file to fetch.
    const all = [...SPECIES_GROUPS, 'custom' as const].map(groupPicture);
    expect(new Set(all).size).toBe(9);
    for (const url of all) expect(url).toMatch(/^data:image\/svg\+xml/);
  });
});
