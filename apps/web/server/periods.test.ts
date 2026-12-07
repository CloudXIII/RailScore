import { describe, expect, it } from "vitest";
import { searchPeriods, slowerPeriod } from "./periods";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe("searchPeriods", () => {
  it("gives HSP the days before Darwin's first whole day", () => {
    expect(searchPeriods(30, at("2026-11-10"), "2026-11-04", true)).toEqual({
      period: { from: "2026-10-11", to: "2026-11-09" },
      hsp: { from: "2026-10-11", to: "2026-11-03" },
    });
  });

  it("starts at the first Darwin day without HSP", () => {
    expect(
      searchPeriods(30, at("2026-11-10"), "2026-11-04", false).period,
    ).toEqual({ from: "2026-11-04", to: "2026-11-09" });
  });

  it("stops asking HSP once Darwin covers the period", () => {
    // 30 days ending 3 December start on 4 November.
    expect(searchPeriods(30, at("2026-12-04"), "2026-11-04", true)).toEqual({
      period: { from: "2026-11-04", to: "2026-12-03" },
    });
    expect(searchPeriods(90, at("2026-12-04"), "2026-11-04", true).hsp).toEqual(
      { from: "2026-09-05", to: "2026-11-03" },
    );
    expect(
      searchPeriods(90, at("2027-02-02"), "2026-11-04", true).hsp,
    ).toBeUndefined();
  });

  it("would count Darwin's days alone for periods longer than 90 days", () => {
    expect(searchPeriods(365, at("2026-11-10"), "2026-11-04", true)).toEqual({
      period: { from: "2026-11-04", to: "2026-11-09" },
    });
    expect(
      searchPeriods(180, at("2027-06-01"), "2026-11-04", true).period,
    ).toEqual({ from: "2026-12-03", to: "2027-05-31" });
  });

  it("covers the whole period from HSP on Darwin's first day", () => {
    expect(searchPeriods(7, at("2026-11-04"), "2026-11-04", true)).toEqual({
      period: { from: "2026-10-28", to: "2026-11-03" },
      hsp: { from: "2026-10-28", to: "2026-11-03" },
    });
  });
});

describe("slowerPeriod", () => {
  it("drops 60 days once Darwin holds 60 days, and drops 90 once it holds 90", () => {
    expect(slowerPeriod(at("2026-12-07"), "2026-11-04", true)).toBe(60);
    expect(slowerPeriod(at("2027-01-02"), "2026-11-04", true)).toBe(60);
    // 60 days ending 2 January 2027 start on 4 November 2026.
    expect(slowerPeriod(at("2027-01-03"), "2026-11-04", true)).toBe(90);
    expect(slowerPeriod(at("2027-02-01"), "2026-11-04", true)).toBe(90);
    // 90 days ending 1 February 2027 start on 4 November 2026.
    expect(slowerPeriod(at("2027-02-02"), "2026-11-04", true)).toBeUndefined();
  });

  it("is undefined when HSP is not configured", () => {
    expect(slowerPeriod(at("2026-12-07"), "2026-11-04", false)).toBeUndefined();
  });
});
