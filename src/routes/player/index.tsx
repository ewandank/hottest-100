import { makePersisted } from "@solid-primitives/storage";
import { createFileRoute } from "@tanstack/solid-router";
import AlertTriangleIcon from "lucide-solid/icons/triangle-exclamation-point";
import { createEffect, createSignal, For, Show } from "solid-js";

import { Select, SelectOption } from "~/components/select";
import { CountdownPlayer } from "~/routes/player/$playlistId/-countdown-player";
import { SELECTED_PLAYLIST_ID_STORAGE_KEY } from "~/spotify/selected-playlist-id";

export const Route = createFileRoute("/player/")({
  loader: async ({ context }) => {
    const sdk = context.sdk;
    return await sdk.currentUser.playlists.playlists();
  },
  component: PlaylistSelector,
});

function PlaylistSelector() {
  const playlists = Route.useLoaderData();
  const [selectedId, setSelectedId] = makePersisted(createSignal(""), {
    name: SELECTED_PLAYLIST_ID_STORAGE_KEY,
  });
  const [isPlaying, setIsPlaying] = createSignal(Boolean(selectedId()));
  const [hasStarted, setHasStarted] = createSignal(Boolean(selectedId()));
  const selectedPlaylist = () =>
    playlists()?.items.find((playlist) => playlist.id === selectedId());

  createEffect(() => {
    const items = playlists()?.items;
    const id = selectedId();

    if (items && id && !items.some((playlist) => playlist.id === id)) {
      setSelectedId("");
      setIsPlaying(false);
      setHasStarted(false);
    }
  });

  return (
    <>
      <Show when={hasStarted() ? selectedPlaylist() : undefined}>
        {(playlist) => (
          <div class={isPlaying() ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
            <CountdownPlayer playlistId={playlist().id} onExit={() => setIsPlaying(false)} />
          </div>
        )}
      </Show>
      <Show when={!isPlaying() || !selectedPlaylist()}>
        <div class="flex flex-1 flex-col items-center justify-center">
          <div class="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4">
            <div class="flex gap-2 rounded-lg bg-amber-100 p-3 text-amber-700">
              {/* I can't really make this actually check since you need to be playing to see the queue. */}
              <AlertTriangleIcon /> Please check that your queue is empty on another device before
              starting.
            </div>
            <Select
              id="playlist-select"
              value={selectedId()}
              onChange={(e) => setSelectedId(e.currentTarget.value)}
              class="w-full"
            >
              <SelectOption value="" disabled>
                Please select a playlist to shuffle...
              </SelectOption>
              <For each={playlists()?.items}>
                {(pl) => <SelectOption value={pl.id}>{pl.name}</SelectOption>}
              </For>
            </Select>
            <button
              type="button"
              disabled={!selectedPlaylist()}
              onClick={() => {
                setHasStarted(true);
                setIsPlaying(true);
              }}
              class={`flex h-12 w-full items-center justify-center rounded-lg px-4 py-3 text-center text-lg ${selectedPlaylist() ? "bg-accent text-accent-foreground" : "cursor-disabled bg-muted text-muted-foreground"}`}
            >
              Start the countdown
            </button>
          </div>
        </div>
      </Show>
    </>
  );
}
