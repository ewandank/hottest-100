import { getRouteApi } from "@tanstack/solid-router";
import EyeIcon from "lucide-solid/icons/eye";
import EyeOffIcon from "lucide-solid/icons/eye-off";
import GalleryVertical from "lucide-solid/icons/gallery-vertical";
import List from "lucide-solid/icons/list";
import Pause from "lucide-solid/icons/pause";
import Play from "lucide-solid/icons/play";
import TrashIcon from "lucide-solid/icons/trash";
import { type Component, Show, Suspense } from "solid-js";

import { LoadingSpinner } from "~/components/loading-spinner";
import { PlayerStateProvider, usePlayerContext } from "~/context/context";

import { ListView } from "./-list-view";
import { StatsView } from "./-stats-grid";
import { ExportButton } from "./-toolbar/-export-button";
import { LogoutButton } from "./-toolbar/-logout-button";

const route = getRouteApi("/player/$playlistId");

export const CountdownPlayer: Component = () => {
  const params = route.useParams();
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Show when={params().playlistId} keyed>
        {(playlistId) => (
          <PlayerStateProvider playlistId={playlistId}>
            <CountdownPlayerContent />
          </PlayerStateProvider>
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
        <StatsView />
      </div>
    </div>
  </div>
);

const Toolbar: Component = () => {
  const playerState = usePlayerContext();
  return (
    <div class="flex w-full flex-row items-center">
      <div class="flex justify-start">
        <div class="flex flex-row divide-gray-600 overflow-hidden rounded-md border border-gray-600 bg-white">
          <button
            class={`px-4 py-2 first:rounded-l-md focus:outline-none ${playerState.view() === "list" ? "bg-slate-600" : "bg-white"}`}
            onClick={() => playerState.setView("list")}
          >
            <List class={playerState.view() === "list" ? "text-white" : "text-gray-600"} />
          </button>
          <button
            class={`px-4 py-2 focus:outline-none ${playerState.view() === "compact-list" ? "bg-slate-600" : "bg-white"}`}
            onClick={() => playerState.setView("compact-list")}
          >
            <GalleryVertical
              class={playerState.view() === "compact-list" ? "text-white" : "text-gray-600"}
            />
          </button>
        </div>
      </div>
      <div class="flex flex-1 justify-center">
        <button
          disabled={playerState.countdownDisabled()}
          onClick={() => {
            if (playerState.countdownPending() || playerState.iterator() === undefined) {
              void playerState.startCountdown();
            } else {
              void playerState.togglePlayback();
            }
          }}
        >
          <Show when={playerState.paused()}>
            <Play class="text-gray-600" />
          </Show>
          <Show when={!playerState.paused()}>
            <Pause class="text-gray-600" />
          </Show>
        </button>
      </div>
      <div class="flex justify-end gap-2">
        <TrashIcon onClick={playerState.resetProgress} />
        <ExportButton />
        <LogoutButton />
        {import.meta.env.DEV &&
          (playerState.showSpoilers() ? (
            <EyeIcon onClick={() => playerState.setShowSpoilers(false)} />
          ) : (
            <EyeOffIcon onClick={() => playerState.setShowSpoilers(true)} />
          ))}
      </div>
    </div>
  );
};
