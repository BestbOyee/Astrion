import { describe, expect, it } from "vitest";
import { checkMaximum, checkMinimum, checkRange } from "@/modules/orbits";

describe("checkMinimum", () => {
  it("passes when the value is above or equal to the minimum", () => {
    expect(checkMinimum(90, 88)).toEqual({ meets: true, margin: 2 });
    expect(checkMinimum(88, 88)).toEqual({ meets: true, margin: 0 });
  });

  it("fails with a negative margin when the value is below the minimum", () => {
    expect(checkMinimum(85, 88)).toEqual({ meets: false, margin: -3 });
  });

  it("rejects non-finite inputs", () => {
    expect(() => checkMinimum(Number.NaN, 88)).toThrow(RangeError);
    expect(() => checkMinimum(90, Infinity)).toThrow(RangeError);
  });
});

describe("checkMaximum", () => {
  it("passes when the value is below or equal to the maximum", () => {
    expect(checkMaximum(85, 90)).toEqual({ meets: true, margin: 5 });
    expect(checkMaximum(90, 90)).toEqual({ meets: true, margin: 0 });
  });

  it("fails with a negative margin when the value is above the maximum", () => {
    expect(checkMaximum(95, 90)).toEqual({ meets: false, margin: -5 });
  });

  it("rejects non-finite inputs", () => {
    expect(() => checkMaximum(85, Number.NaN)).toThrow(RangeError);
    expect(() => checkMaximum(Infinity, 90)).toThrow(RangeError);
  });
});

describe("checkRange", () => {
  it("passes inside and on the boundaries, with the nearest-limit margin", () => {
    expect(checkRange(680, 550, 850)).toEqual({ meets: true, margin: 130 });
    expect(checkRange(550, 550, 850)).toEqual({ meets: true, margin: 0 });
    expect(checkRange(850, 550, 850)).toEqual({ meets: true, margin: 0 });
    expect(checkRange(97, 97, 101)).toEqual({ meets: true, margin: 0 });
  });

  it("fails below or above the range with a negative nearest margin", () => {
    expect(checkRange(500, 550, 850)).toEqual({ meets: false, margin: -50 });
    expect(checkRange(900, 550, 850)).toEqual({ meets: false, margin: -50 });
    expect(checkRange(96.5, 97, 101)).toEqual({ meets: false, margin: -0.5 });
  });

  it("rejects invalid ranges and non-finite values", () => {
    expect(() => checkRange(5, 10, 1)).toThrow(RangeError);
    expect(() => checkRange(Number.NaN, 0, 10)).toThrow(RangeError);
    expect(() => checkRange(5, 0, Number.POSITIVE_INFINITY)).toThrow(
      RangeError,
    );
  });
});
