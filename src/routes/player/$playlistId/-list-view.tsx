import { For, Show } from "solid-js";

import { TrackView } from "~/components/track";
import { usePlayerContext } from "~/context/context";

export const ListView = () => {
  const playerState = usePlayerContext();
  const showAlbumArt = () => playerState.view() === "list";
  return (
    <div class="flex flex-col" classList={{ "gap-8": showAlbumArt(), "gap-4": !showAlbumArt() }}>
      <For each={playerState.tracks()}>
        {(track, index) => (
          // This can't use `currentTracks` otherwise we get the indices wrong.
          <Show when={playerState.listCurrentIndex()! <= index() + 1}>
            <TrackView track={track} idx={index() + 1} showAlbumArt={showAlbumArt()} />
          </Show>
        )}
      </For>
    </div>
  );
};
