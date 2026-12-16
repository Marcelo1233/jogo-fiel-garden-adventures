import { describe, expect, it } from "vitest";
import { GREENHOUSE_ENTRY, isGreenhouseFree, nearGreenhouse, nearGreenhouseExit, advanceClock, formatClock, HOUSE_ENTRY, isFree, isIndoorFree, nearHouse, nearHouseExit, nearMailbox, nearSwing, WALK_SPEED } from "../components/game/world";

describe("world", () => {
  it("allows entering the house only near its front door", () => {
    expect(isFree(53, 48)).toBe(true);
    expect(nearHouse(53, 48)).toBe(true);
    expect(nearHouse(49, 62)).toBe(false);
    expect(nearHouse(60, 47)).toBe(false);
  });
  it("provides a walkable indoor entrance and an exit within reach", () => {
    expect(isIndoorFree(HOUSE_ENTRY.x, HOUSE_ENTRY.y)).toBe(true);
    expect(nearHouseExit(HOUSE_ENTRY.x, HOUSE_ENTRY.y)).toBe(true);
    for (let y = 45; y <= 78; y++) expect(isIndoorFree(51, y)).toBe(true);
    expect(nearHouseExit(51, 60)).toBe(false);
  });
  it("blocks indoor furniture and exterior space", () => {
    expect(isIndoorFree(30, 25)).toBe(false);
    expect(isIndoorFree(48, 25)).toBe(false);
    expect(isIndoorFree(70, 60)).toBe(false);
    expect(isIndoorFree(85, 60)).toBe(false);
    expect(isIndoorFree(51, 90)).toBe(false);
  });
  it("enters the greenhouse at its door and walks the centre path", () => {
    expect(isFree(25, 48)).toBe(true);
    expect(nearGreenhouse(25, 48)).toBe(true);
    expect(nearGreenhouse(40, 55)).toBe(false);
    expect(isGreenhouseFree(GREENHOUSE_ENTRY.x, GREENHOUSE_ENTRY.y)).toBe(true);
    for (let y = 57; y <= 85; y++) expect(isGreenhouseFree(50, y)).toBe(true);
    expect(nearGreenhouseExit(50, 86)).toBe(true);
    expect(nearGreenhouseExit(50, 70)).toBe(false);
    expect(isGreenhouseFree(37, 72)).toBe(false);
    expect(isGreenhouseFree(65, 72)).toBe(false);
  });
  it("enables opening the mailbox only when the character is within reach", () => {
    expect(isFree(60, 50)).toBe(true);
    expect(nearMailbox(60, 50)).toBe(true);
    expect(nearMailbox(64, 47)).toBe(true);
    expect(nearMailbox(65, 47)).toBe(false);
    expect(nearMailbox(49, 62)).toBe(false);
  });
  it("uses a gentler walking speed", () => {
    expect(WALK_SPEED).toBe(9);
  });
  it("allows a continuous grassy path to the swing without opening the pond", () => {
    for (let y = 62; y >= 38; y--) expect(isFree(67, y)).toBe(true);
    for (let x = 67; x <= 77; x++) expect(isFree(x, 38)).toBe(true);
    expect(isFree(77, 50)).toBe(false);
    expect(isFree(55, 30)).toBe(false);
  });
  it("enables the swing hand only within reach", () => {
    expect(nearSwing(77, 38)).toBe(true);
    expect(nearSwing(67, 38)).toBe(false);
  });
  it("starts at Qui, 24 16:20", () => {
    expect(formatClock({ min: 980, day: 4, date: 24 })).toEqual({ time: "16:20", date: "Qui, 24" });
  });
  it("rolls to the next day at midnight", () => {
    expect(formatClock(advanceClock({ min: 1439, day: 4, date: 24 }, 1))).toEqual({ time: "00:00", date: "Sex, 25" });
  });
  it("blocks the river but not the bridge", () => {
    expect(isFree(30, 90)).toBe(false);
    expect(isFree(48.5, 90)).toBe(true);
  });
});
