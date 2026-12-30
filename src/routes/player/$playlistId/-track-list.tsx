import { For, Show } from "solid-js";

import { TrackView } from "~/components/track";
import { usePlayerContext } from "~/context/context";
import { usePlayerViewContext } from "~/context/player-view-context";

export const TrackList = () => {
  const playerState = usePlayerContext();
  const playerView = usePlayerViewContext();
  return (
    <div
      class="flex w-2/5 flex-col overflow-y-auto"
      classList={{
        "gap-8": playerView.compact(),
        "gap-4": !playerView.compact(),
      }}
    >
      <For each={playerState.tracks()}>
        {(track, index) => (
          // This can't use `currentTracks` otherwise we get the indices wrong.
          <Show when={playerState.currentIndex()! <= index()}>
            <TrackView track={track} idx={index() + 1} showAlbumArt={playerView.compact()} />
          </Show>
        )}
      </For>
    </div>
  );
};
