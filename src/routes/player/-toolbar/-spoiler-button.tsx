import EyeIcon from "lucide-solid/icons/eye";
import EyeOffIcon from "lucide-solid/icons/eye-off";

import { usePlayerContext } from "~/context/context";

export const SpoilerButton = () => {
  const playerState = usePlayerContext();

  return (
    <button
      aria-label={playerState.showSpoilers() ? "Hide spoilers" : "Show spoilers"}
      onClick={playerState.toggleSpoilers}
    >
      {playerState.showSpoilers() ? <EyeIcon /> : <EyeOffIcon />}
    </button>
  );
};
