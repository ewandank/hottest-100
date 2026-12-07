import { createMemo, For, type Component } from "solid-js";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/Card";
import { usePlayerContext } from "~/context/context";

export const SongsByYear: Component = () => {
  const playerState = usePlayerContext();
  const years = createMemo(() => {
    const internalCounts: Record<string, number> = {};
    for (const track of playerState.currentTracks() ?? []) {
      const year = track.track.album.release_date.slice(0, 4);
      internalCounts[year] = (internalCounts[year] || 0) + 1;
    }
    const sortedCounts = Object.entries(internalCounts).toSorted((a, b) => {
      // First sort by count (descending)
      const countDiff = b[1] - a[1];
      if (countDiff !== 0) {
        return countDiff;
      }

      // If counts are equal, sort by year (descending/newest first)
      return parseInt(b[0]) - parseInt(a[0]);
    });
    return sortedCounts;
  });
  return (
    <Card class="col-span-2">
      <CardHeader>
        <CardTitle>Songs By Year</CardTitle>
      </CardHeader>
      <CardContent class="h-36 overflow-y-auto">
        <For each={years()}>
          {([year, num]) => (
            <p>
              {year} - {num}
            </p>
          )}
        </For>
        {years().length === 0 && <p>No songs available</p>}
      </CardContent>
    </Card>
  );
};
