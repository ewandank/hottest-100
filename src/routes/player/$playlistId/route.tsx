import { createFileRoute } from "@tanstack/solid-router";

import { CountdownPlayer } from "~/routes/player/$playlistId/-countdown-player";

export const Route = createFileRoute("/player/$playlistId")({
  head: () => ({
    scripts: [{ src: "https://sdk.scdn.co/spotify-player.js" }],
  }),
  component: CountdownPlayer,
});
