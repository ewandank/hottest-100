import TrashIcon from "lucide-solid/icons/trash";
import type { Component } from "solid-js";

import { usePlayerContext } from "~/context/context";

export const ResetProgressButton: Component<{ onExit: () => void }> = (props) => {
  const playerState = usePlayerContext();

  return (
    <button
      aria-label="Reset progress"
      disabled={playerState.countdownDisabled()}
      onClick={async () => {
        if (
          !window.confirm(
            "Are you sure you want to reset? This will stop playback, reshuffle the playlist, reset the countdown, and return to the playlist selector.",
          )
        ) {
          return;
        }

        await playerState.resetProgress();
        props.onExit();
      }}
    >
      <TrashIcon />
    </button>
  );
};
