import TrashIcon from "lucide-solid/icons/trash";

import { usePlayerContext } from "~/context/context";

export const ResetProgressButton = () => {
  const playerState = usePlayerContext();
  return (
    <button aria-label="Reset progress" onClick={playerState.resetProgress}>
      <TrashIcon />
    </button>
  );
};
