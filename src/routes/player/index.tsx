import { createFileRoute, Link } from "@tanstack/solid-router";
import AlertTriangleIcon from "lucide-solid/icons/triangle-exclamation-point";
import { createSignal, For } from "solid-js";

import { Select, SelectOption } from "~/components/select";

export const Route = createFileRoute("/player/")({
  loader: async ({ context }) => {
    const sdk = context.sdk;
    return await sdk.currentUser.playlists.playlists();
  },
  component: PlaylistSelector,
});

function PlaylistSelector() {
  const playlists = Route.useLoaderData();
  const [selectedId, setSelectedId] = createSignal("");

  return (
    <div class="flex flex-1 flex-col items-center justify-center">
      <div class="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4">
        <div class="flex gap-2 rounded-lg bg-warning p-3 text-warning-foreground">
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
        <Link
          to="/player/$playlistId"
          params={{ playlistId: selectedId() }}
          disabled={!selectedId()}
          // classList doesn't work here for some reason...
          class={`flex h-12 w-full items-center justify-center rounded-lg px-4 py-3 text-center text-lg ${selectedId() ? "bg-accent text-accent-foreground" : "cursor-disabled bg-muted text-muted-foreground"}`}
        >
          Start the countdown
        </Link>
      </div>
    </div>
  );
}
