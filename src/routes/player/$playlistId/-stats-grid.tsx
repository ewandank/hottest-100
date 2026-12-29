import {
  formatTrackDuration,
  formatTrackReleaseDate,
} from "~/routes/player/$playlistId/-stats/track-display";
import type { ActualPlaylistedTrack } from "~/types/spotify";

import { BackToBack } from "~/routes/player/$playlistId/-stats/back-to-back";
import { ExtremeSong } from "~/routes/player/$playlistId/-stats/extreme-song";
import { PercentageExplicit } from "~/routes/player/$playlistId/-stats/percentage-explicit";
import { SongsByYear } from "~/routes/player/$playlistId/-stats/songs-by-year";
import { TopNArtists } from "~/routes/player/$playlistId/-stats/top-n-artists";
import { UserCountGraph } from "~/routes/player/$playlistId/-stats/user-count-graph";

const sortByDuration = (a: ActualPlaylistedTrack, b: ActualPlaylistedTrack) =>
  a.track.duration_ms - b.track.duration_ms;

const sortByReleaseDate = (a: ActualPlaylistedTrack, b: ActualPlaylistedTrack) =>
  a.track.album.release_date.localeCompare(b.track.album.release_date);

export const StatsGrid = () => {
  return (
    <div class="grid min-h-0 flex-1 grid-cols-6 gap-5 overflow-y-auto">
      <UserCountGraph />
      <TopNArtists />
      <ExtremeSong
        order="asc"
        title="Shortest Song"
        sortFn={sortByDuration}
        displayFn={formatTrackDuration}
      />
      <ExtremeSong
        order="desc"
        title="Longest Song"
        sortFn={sortByDuration}
        displayFn={formatTrackDuration}
      />
      <SongsByYear />
      <BackToBack />
      <PercentageExplicit />
      <ExtremeSong
        order="desc"
        title="Newest Song"
        sortFn={sortByReleaseDate}
        displayFn={formatTrackReleaseDate}
      />
      <ExtremeSong
        order="asc"
        title="Oldest Song"
        sortFn={sortByReleaseDate}
        displayFn={formatTrackReleaseDate}
      />
    </div>
  );
};
