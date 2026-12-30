import { createMemo, type Component } from "solid-js";

import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "~/components/card";
import { usePlayerContext } from "~/context/context";

export const PercentageExplicit: Component = () => {
  const playerState = usePlayerContext();
  const percentage = createMemo(() => {
    const tracks = playerState.currentTracks();
    if (!tracks || tracks.length === 0) {
      return undefined;
    }

    let numExplicit = 0;
    for (const track of tracks) {
      if (track.track.explicit) {
        numExplicit++;
      }
    }
    return (numExplicit / tracks.length) * 100;
  });

  return (
    <Card class="col-span-2 flex flex-col">
      <CardHeader>
        <CardTitle>% of F**ks given</CardTitle>
      </CardHeader>
      <CardContent class="flex flex-1">
        {percentage() !== undefined ? (
          <div class="flex size-full items-center justify-center text-7xl font-extrabold">
            {percentage()?.toFixed(2)}%
          </div>
        ) : (
          "No songs available"
        )}
      </CardContent>
      <CardFooter class="text-xs opacity-80">
        <p>
          Percentage of songs flagged by Spotify as <i>Explicit</i>.
        </p>
      </CardFooter>
    </Card>
  );
};
