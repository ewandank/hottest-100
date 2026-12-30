import { describe, expect, it } from "vitest";

import {
  formatTrackDuration,
  formatTrackReleaseDate,
} from "~/routes/player/$playlistId/-stats/track-display";

describe("formatTrackDuration", () => {
  const cases = [
    { millis: 0, expected: "0 Mins 00 Secs " },
    { millis: 59000, expected: "0 Mins 59 Secs " },
    { millis: 59999, expected: "0 Mins 59 Secs " },
    { millis: 60000, expected: "1 Mins 00 Secs " },
    { millis: 61000, expected: "1 Mins 01 Secs " },
    { millis: 299000, expected: "4 Mins 59 Secs " },
    { millis: 299999, expected: "4 Mins 59 Secs " },
    { millis: 300000, expected: "5 Mins 00 Secs " },
    { millis: 300001, expected: "5 Mins 00 Secs " },
  ];

  it.for(cases)("formats $millis ms as $expected", ({ millis, expected }) => {
    expect(formatTrackDuration({ track: { duration_ms: millis } })).toBe(expected);
  });
});

describe("formatTrackReleaseDate", () => {
  it("formats the track's release date", () => {
    expect(formatTrackReleaseDate({ track: { album: { release_date: "2020-12-31" } } })).toBe(
      "31/12/2020",
    );
  });
});
