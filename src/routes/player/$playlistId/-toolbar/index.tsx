import type { Component } from "solid-js";

import { CompactListViewButton } from "./-compact-list-view-button";
import { ExportButton } from "./-export-button";
import { ListViewButton } from "./-list-view-button";
import { LogoutButton } from "./-logout-button";
import { PlaybackButton } from "./-playback-button";
import { ResetProgressButton } from "./-reset-progress-button";
import { SpoilerButton } from "./-spoiler-button";

export const Toolbar: Component = () => (
  <div class="flex w-full flex-row items-center">
    <div class="flex justify-start">
      <div class="flex flex-row divide-gray-600 overflow-hidden rounded-md border border-gray-600 bg-white">
        <ListViewButton />
        <CompactListViewButton />
      </div>
    </div>
    <div class="flex flex-1 justify-center">
      <PlaybackButton />
    </div>
    <div class="flex justify-end gap-2">
      <ResetProgressButton />
      <ExportButton />
      <LogoutButton />
      {import.meta.env.DEV && <SpoilerButton />}
    </div>
  </div>
);
