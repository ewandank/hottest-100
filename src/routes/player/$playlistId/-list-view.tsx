import { For, Show } from "solid-js";

import { TrackView } from "~/components/track";
import { usePlayerContext } from "~/context/context";
import { usePlayerViewContext } from "~/context/player-view-context";

export const ListView = () => {
  const playerState = usePlayerContext();
  const playerView = usePlayerViewContext();
  return (
    <div
      class="flex flex-col"
      classList={{
        "gap-8": playerView.showAlbumArt(),
        "gap-4": !playerView.showAlbumArt(),
      }}
    >
      <For each={playerState.tracks()}>
        {(track, index) => (
          // This can't use `currentTracks` otherwise we get the indices wrong.
          <Show when={playerState.currentIndex()! <= index()}>
            <TrackView
              track={track}
              idx={index() + 1}
              showAlbumArt={playerView.showAlbumArt()}
            />
          </Show>
        )}
      </For>
    </div>
  );
};
