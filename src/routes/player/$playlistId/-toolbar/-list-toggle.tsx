import GalleryVertical from "lucide-solid/icons/gallery-vertical";
import List from "lucide-solid/icons/list";

import { usePlayerViewContext } from "~/context/player-view-context";

const ListViewButton = () => {
  const playerView = usePlayerViewContext();
  const selected = () => playerView.view() === "list";

  return (
    <button
      class={`px-4 py-2 first:rounded-l-md focus:outline-none ${selected() ? "bg-slate-600" : "bg-white"}`}
      onClick={() => playerView.setView("list")}
    >
      <List class={selected() ? "text-white" : "text-gray-600"} />
    </button>
  );
};

const CompactListViewButton = () => {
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

export const ListToggle = () => (
  <div class="flex flex-row divide-gray-600 overflow-hidden rounded-md border border-gray-600 bg-white">
    <ListViewButton />
    <CompactListViewButton />
  </div>
);
