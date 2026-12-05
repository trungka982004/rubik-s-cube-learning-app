import { describe, expect, it } from 'vitest';
import {
  CUBE_COLORS,
  CUBE_SITUATION_KEYS,
  type CubeFace,
  getCubeSituation,
} from './cubeSituations';

describe('cubeSituations', () => {
  it('resolves all 12 CFOP situations by explicit key', () => {
    expect(CUBE_SITUATION_KEYS).toHaveLength(12);
    for (const key of CUBE_SITUATION_KEYS) {
      const situation = getCubeSituation(key);
      expect(situation.key).toBe(key);
      expect(situation.title.length).toBeGreaterThan(0);
      expect(situation.description.length).toBeGreaterThan(0);
      expect(['U', 'D', 'L', 'R', 'F', 'B']).toContain(situation.highlightFace);
    }
  });

  it('maps CFOP curriculum lesson IDs to their matching situations', () => {
    expect(getCubeSituation('1-2-1').key).toBe('daisy_complete');
    expect(getCubeSituation('1-2-2').key).toBe('daisy_mid_edge');
    expect(getCubeSituation('1-2-3').key).toBe('daisy_slot_blocked');
    expect(getCubeSituation('1-2-4').key).toBe('daisy_flipped');
    expect(getCubeSituation('1-2-5').key).toBe('daisy_complete');
    expect(getCubeSituation('1-3-2').key).toBe('white_cross');
    expect(getCubeSituation('1-4-4').key).toBe('first_layer');
    expect(getCubeSituation('2-2-1').key).toBe('f2l_trigger_right');
    expect(getCubeSituation('2-3-3').key).toBe('f2l_trigger_left');
    expect(getCubeSituation('4-1-1').key).toBe('oll_cross');
    expect(getCubeSituation('4-2-5').key).toBe('oll_cross');
    expect(getCubeSituation('4-3-2').key).toBe('oll_sune');
    expect(getCubeSituation('5-1-1').key).toBe('pll_headlights');
    expect(getCubeSituation('unknown-id').key).toBe('solved');
    expect(getCubeSituation().key).toBe('solved');
  });

  it('produces valid hex colors for all outer stickers across all 12 situations', () => {
    const faces: CubeFace[] = ['U', 'D', 'L', 'R', 'F', 'B'];
    const validColors = new Set<number>(Object.values(CUBE_COLORS));

    for (const key of CUBE_SITUATION_KEYS) {
      const situation = getCubeSituation(key);
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            for (const face of faces) {
              const color = situation.getStickerColor(x, y, z, face);
              expect(color).not.toBeNull();
              expect(validColors.has(color as number)).toBe(true);
            }
          }
        }
      }
    }
  });

  it('places 4 white petals around yellow center in daisy_complete', () => {
    const daisy = getCubeSituation('1-2-1');
    expect(daisy.getStickerColor(0, 1, 0, 'U')).toBe(CUBE_COLORS.YELLOW);
    expect(daisy.getStickerColor(0, 1, 1, 'U')).toBe(CUBE_COLORS.WHITE);
    expect(daisy.getStickerColor(0, 1, -1, 'U')).toBe(CUBE_COLORS.WHITE);
    expect(daisy.getStickerColor(1, 1, 0, 'U')).toBe(CUBE_COLORS.WHITE);
    expect(daisy.getStickerColor(-1, 1, 0, 'U')).toBe(CUBE_COLORS.WHITE);
  });

  it('highlights Sune yellow cross + single UFL corner in oll_sune', () => {
    const sune = getCubeSituation('4-3-1');
    expect(sune.getStickerColor(-1, 1, 1, 'U')).toBe(CUBE_COLORS.YELLOW);
    expect(sune.getStickerColor(1, 1, 1, 'U')).toBe(CUBE_COLORS.GREY);
    expect(sune.getStickerColor(1, 1, 1, 'R')).toBe(CUBE_COLORS.YELLOW);
  });
});
