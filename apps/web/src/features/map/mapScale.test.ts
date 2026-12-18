import { describe, expect, it } from 'vitest';
import { distanceOf, formatDistance, niceDistance, scaleBar } from './mapScale';

const labels = { km: 'km', mi: 'mi', league: 'lieues' };

describe('échelle de carte', () => {
  it('convertit un tracé en distance réelle', () => {
    expect(distanceOf([[0, 0], [500, 0]], { width: 1000, scale: { distance: 200, unit: 'km' } })).toBe(100);
  });

  it('ne donne rien sans échelle', () => {
    expect(distanceOf([[0, 0], [500, 0]], { width: 1000 })).toBeUndefined();
  });

  it('arrondit la barre à une valeur ronde', () => {
    expect(niceDistance(37)).toBe(20);
    expect(niceDistance(120)).toBe(100);
    expect(niceDistance(5.5)).toBe(5);
    expect(niceDistance(0.7)).toBe(0.5);
  });

  it('dessine une barre proportionnelle à la largeur', () => {
    expect(scaleBar({ distance: 500, unit: 'km' }, 2000)).toEqual({ distance: 100, width: 400 });
  });

  it('écrit la distance avec son unité', () => {
    expect(formatDistance(12.345, 'league', labels)).toBe('12.3 lieues');
    expect(formatDistance(250.6, 'km', labels)).toBe('251 km');
  });
});
