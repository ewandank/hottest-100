import Pause from "lucide-solid/icons/pause";
import Play from "lucide-solid/icons/play";
import { Show } from "solid-js";

import { usePlayerContext } from "~/context/context";

export const PlaybackButton = () => {
  const playerState = usePlayerContext();

  return (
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
  );
};
