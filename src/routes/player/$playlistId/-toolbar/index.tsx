import type { Component } from "solid-js";

import { ExportButton } from "~/routes/player/$playlistId/-toolbar/-export-button";
import { ListToggle } from "~/routes/player/$playlistId/-toolbar/-list-toggle";
import { LogoutButton } from "~/routes/player/$playlistId/-toolbar/-logout-button";
import { PlaybackButton } from "~/routes/player/$playlistId/-toolbar/-playback-button";
import { ResetProgressButton } from "~/routes/player/$playlistId/-toolbar/-reset-progress-button";
import { SpoilerButton } from "~/routes/player/$playlistId/-toolbar/-spoiler-button";

export const Toolbar: Component<{ onExit: () => void }> = (props) => (
  <div class="flex w-full flex-row items-center">
    <div class="flex justify-start">
      <ListToggle />
    </div>
    <div class="flex flex-1 justify-center">
      <PlaybackButton />
    </div>
    <div class="flex justify-end gap-2">
      <ResetProgressButton onExit={props.onExit} />
      <ExportButton />
      <LogoutButton />
      {import.meta.env.DEV && <SpoilerButton />}
    </div>
  </div>
);
