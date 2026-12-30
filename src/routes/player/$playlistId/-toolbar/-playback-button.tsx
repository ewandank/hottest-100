import Pause from "lucide-solid/icons/pause";
import Play from "lucide-solid/icons/play";
import PlayOff from "lucide-solid/icons/play-off";
import { Show } from "solid-js";

import { usePlayerContext } from "~/context/context";

export const PlaybackButton = () => {
  const playerState = usePlayerContext();

  return (
    <button
      disabled={playerState.countdownDisabled() || playerState.countdownComplete()}
      onClick={() => {
        if (playerState.countdownPending() || playerState.iterator() === undefined) {
          void playerState.startCountdown();
        } else {
          void playerState.togglePlayback();
        }
      }}
    >
      <Show
        when={playerState.countdownComplete()}
        fallback={
          <Show when={playerState.paused()} fallback={<Pause class="text-foreground" />}>
            <Play class="text-foreground" />
          </Show>
        }
      >
        <PlayOff class="text-foreground" />
      </Show>
    </button>
  );
};
