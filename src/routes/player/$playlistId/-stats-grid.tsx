import { formatDateForDisplay, millisToMinutesAndSeconds } from "~/utils";

import { BackToBack } from "./-stats/back-to-back";
import { ExtremeSong } from "./-stats/extreme-song";
import { PercentageExplicit } from "./-stats/percentage-explicit";
import { SongsByYear } from "./-stats/songs-by-year";
import { TopNArtists } from "./-stats/top-n-artists";
import { UserCountGraph } from "./-stats/user-count-graph";

export const StatsView = () => {
  return (
    <div class="grid h-fit grid-cols-6 gap-5">
      <UserCountGraph />
      <TopNArtists />
      <ExtremeSong
        order="asc"
        title="Shortest Song"
        sortFn={(a, b) => a.track.duration_ms - b.track.duration_ms}
        displayFn={(track) => millisToMinutesAndSeconds(track.track.duration_ms)}
      />
      <ExtremeSong
        order="desc"
        title="Longest Song"
        sortFn={(a, b) => a.track.duration_ms - b.track.duration_ms}
        displayFn={(track) => millisToMinutesAndSeconds(track.track.duration_ms)}
      />
      <SongsByYear />
      <BackToBack />
      <PercentageExplicit />
      <ExtremeSong
        order="desc"
        title="Newest Song"
        sortFn={(a, b) => a.track.album.release_date.localeCompare(b.track.album.release_date)}
        displayFn={(track) => formatDateForDisplay(track.track.album.release_date)}
      />
      <ExtremeSong
        order="asc"
        title="Oldest Song"
        sortFn={(a, b) => a.track.album.release_date.localeCompare(b.track.album.release_date)}
        displayFn={(track) => formatDateForDisplay(track.track.album.release_date)}
      />
    </div>
  );
};
