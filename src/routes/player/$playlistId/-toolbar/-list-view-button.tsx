import List from "lucide-solid/icons/list";

import { usePlayerViewContext } from "~/context/player-view-context";

export const ListViewButton = () => {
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
