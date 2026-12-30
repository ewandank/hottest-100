import TrashIcon from "lucide-solid/icons/trash";

import { usePlayerContext } from "~/context/context";

export const ResetProgressButton = () => {
  const playerState = usePlayerContext();

  return (
    <button
      aria-label="Reset progress"
      disabled={playerState.countdownDisabled()}
      onClick={async () => {
        if (
          !window.confirm(
            "Are you sure you want to reset? This will stop playback, reshuffle the playlist, and reset the countdown to the beginning.",
          )
        ) {
          return;
        }

        await playerState.resetProgress();
      }}
    >
      <TrashIcon />
    </button>
  );
};
