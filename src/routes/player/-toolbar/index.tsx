import type { Component } from "solid-js";

import { ExportButton } from "./-export-button";
import { ListToggle } from "./-list-toggle";
import { LogoutButton } from "./-logout-button";
import { PlaybackButton } from "./-playback-button";
import { ResetProgressButton } from "./-reset-progress-button";
import { SpoilerButton } from "./-spoiler-button";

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
