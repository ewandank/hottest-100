import { getRouteApi } from "@tanstack/solid-router";
import { type Component, Show, Suspense } from "solid-js";

import { LoadingSpinner } from "~/components/loading-spinner";
import { PlayerStateProvider } from "~/context/context";
import { PlayerViewProvider } from "~/context/player-view-context";

import { ListView } from "./-list-view";
import { StatsGrid } from "./-stats-grid";
import { Toolbar } from "./-toolbar";

const route = getRouteApi("/player/$playlistId");

export const CountdownPlayer: Component = () => {
  const params = route.useParams();
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Show when={params().playlistId} keyed>
        {(playlistId) => (
          <PlayerViewProvider>
            <PlayerStateProvider playlistId={playlistId}>
              <CountdownPlayerContent />
            </PlayerStateProvider>
          </PlayerViewProvider>
        )}
      </Show>
    </Suspense>
  );
};

const CountdownPlayerContent: Component = () => (
  <div class="flex min-h-0 flex-1 flex-col gap-4 p-4">
    <Toolbar />
    <div class="flex min-h-0 flex-1 gap-2 overflow-hidden">
      <div class="w-2/5 overflow-y-auto">
        <ListView />
      </div>
      <div class="flex-1 overflow-y-auto">
        <StatsGrid />
      </div>
    </div>
  </div>
);
