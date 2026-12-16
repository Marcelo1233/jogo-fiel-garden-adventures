import { describe, expect, it } from 'vitest';
import { canPet, catFrame, directionFor, distance, followCat, girlFrame } from '../components/game/animation';

describe('character animation', () => {
  it('cycles distinct girl steps and uses directional artwork', () => {
    expect([0,120,240,360].map(t => girlFrame('right', true, t, null, null))).toEqual([0,1,2,3]);
    expect(girlFrame('up', true, 0, null, null)).toBe(8);
    expect(girlFrame('down', true, 0, null, null)).toBe(4);
    expect(directionFor(-1, 0)).toBe('left');
  });
  it('plays front and three-quarter turn frames before walking', () => {
    expect(girlFrame('right', true, 0, 0, null)).toBe(12);
    expect(girlFrame('right', true, 0, 100, null)).toBe(13);
    expect(girlFrame('right', true, 240, 180, null)).toBe(2);
  });
  it('returns to the neutral standing pose after walking in every direction', () => {
    for (const direction of ['up', 'down', 'left', 'right'] as const) {
      for (const elapsed of [0, 120, 240, 360, 1200]) {
        expect(girlFrame(direction, false, elapsed, null, null)).toBe(12);
      }
    }
  });
  it('cycles cat steps then lowers into a seated pose after resting', () => {
    expect([0,110,220,330].map(t => catFrame(true,t,0,null))).toEqual([0,1,2,3]);
    expect(catFrame(false,0,0,null)).toBe(4);
    expect(catFrame(false,0,1200,null)).toBe(7);
  });
  it('uses petting frames for both characters', () => {
    expect(girlFrame('right',false,0,null,0)).toBe(14);
    expect(girlFrame('right',false,0,null,180)).toBe(15);
    expect([0,160,320,480].map(t => catFrame(false,0,0,t))).toEqual([8,9,10,11]);
  });
  it('keeps a comfortable distance without constantly oscillating', () => {
    let cat = {x:69,y:62}; const player = {x:49,y:62};
    for(let i=0;i<200;i++) cat = followCat(cat,player,0.016,false);
    expect(distance(cat,player)).toBeGreaterThanOrEqual(9);
    expect(distance(cat,player)).toBeLessThanOrEqual(10);
    expect(followCat(cat,player,0.016,false).moving).toBe(false);
    expect(canPet(player,cat)).toBe(true);
    expect(canPet(player,{x:80,y:62})).toBe(false);
  });
  it('moves aside when too close and stays still during petting', () => {
    const cat = {x:51,y:62}, player={x:49,y:62};
    expect(followCat(cat,player,0.05,false).x).toBeGreaterThan(51);
    expect(followCat(cat,player,0.05,true)).toEqual({...cat,moving:false});
  });
});
