import GalleryVertical from "lucide-solid/icons/gallery-vertical";
import List from "lucide-solid/icons/list";

import { usePlayerViewContext } from "~/context/player-view-context";

const ListViewButton = () => {
  const playerView = usePlayerViewContext();
  const selected = () => !playerView.compact();

  return (
    <button
      class={`px-4 py-2 first:rounded-l-md focus:outline-none ${selected() ? "bg-accent" : "bg-background"}`}
      onClick={() => playerView.setCompact(false)}
    >
      <List class={selected() ? "text-accent-foreground" : "text-muted-foreground"} />
    </button>
  );
};

const CompactListViewButton = () => {
  const playerView = usePlayerViewContext();
  const selected = () => playerView.compact();

  return (
    <button
      class={`px-4 py-2 focus:outline-none ${selected() ? "bg-accent" : "bg-background"}`}
      onClick={() => playerView.setCompact(true)}
    >
      <GalleryVertical class={selected() ? "text-accent-foreground" : "text-muted-foreground"} />
    </button>
  );
};

export const ListToggle = () => (
  <div class="flex flex-row divide-border overflow-hidden rounded-md border border-border bg-background">
    <ListViewButton />
    <CompactListViewButton />
  </div>
);
