import GalleryVertical from "lucide-solid/icons/gallery-vertical";

import { usePlayerViewContext } from "~/context/player-view-context";

export const CompactListViewButton = () => {
  const playerView = usePlayerViewContext();
  const selected = () => playerView.view() === "compact-list";

  return (
    <button
      class={`px-4 py-2 focus:outline-none ${selected() ? "bg-slate-600" : "bg-white"}`}
      onClick={() => playerView.setView("compact-list")}
    >
      <GalleryVertical class={selected() ? "text-white" : "text-gray-600"} />
    </button>
  );
};
