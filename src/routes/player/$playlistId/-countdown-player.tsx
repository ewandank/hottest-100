import { type Component, Suspense } from "solid-js";

import { LoadingSpinner } from "~/components/loading-spinner";
import { PlayerStateProvider } from "~/context/context";
import { PlayerViewProvider } from "~/context/player-view-context";
import { StatsGrid } from "~/routes/player/$playlistId/-stats-grid";
import { Toolbar } from "~/routes/player/$playlistId/-toolbar";
import { TrackList } from "~/routes/player/$playlistId/-track-list";

export const CountdownPlayer: Component<{ playlistId: string; onExit: () => void }> = (props) => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PlayerViewProvider>
        <PlayerStateProvider playlistId={props.playlistId}>
          <CountdownPlayerContent onExit={props.onExit} />
        </PlayerStateProvider>
      </PlayerViewProvider>
    </Suspense>
  );
};

const CountdownPlayerContent: Component<{ onExit: () => void }> = (props) => (
  <div class="flex min-h-0 flex-1 flex-col gap-4 p-4">
    <Toolbar onExit={props.onExit} />
    <div class="flex min-h-0 flex-1 gap-2 overflow-hidden">
      <TrackList />
      <StatsGrid />
    </div>
  </div>
);
