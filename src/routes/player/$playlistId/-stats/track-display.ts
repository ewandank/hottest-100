import type { ActualPlaylistedTrack } from "~/types/spotify";

type TrackWithDuration = {
  track: Pick<ActualPlaylistedTrack["track"], "duration_ms">;
};

type TrackWithReleaseDate = {
  track: {
    album: Pick<ActualPlaylistedTrack["track"]["album"], "release_date">;
  };
};

export const formatTrackDuration = (track: TrackWithDuration) => {
  const totalSeconds = Math.floor(track.track.duration_ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes} Mins ${String(seconds).padStart(2, "0")} Secs `;
};

export const formatTrackReleaseDate = (track: TrackWithReleaseDate) => {
  const [year, month, day] = track.track.album.release_date.split("-").map(Number);

  if (!year) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    ...(month && { month: "2-digit" }),
    ...(day && { day: "2-digit" }),
    year: "numeric",
  }).format(new Date(year, (month || 1) - 1, day || 1));
};
