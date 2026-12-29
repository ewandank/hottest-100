import { queryOptions, skipToken } from "@tanstack/solid-query";

import { createSpotifyApi } from "~/routes/player/-create-spotify";
import type { ActualPlaylistedTrack } from "~/spotify/types";
import { weightedShuffle } from "~/weighted-shuffle";

const fetchPlaylistTracks = async (
  sdk: ReturnType<typeof createSpotifyApi>,
  playlistId: string,
): Promise<ActualPlaylistedTrack[]> => {
  const fields =
    "items(added_by(id),track(name,album(images,release_date),artists(name),uri,duration_ms,explicit,external_ids(isrc))),total";
  const firstPage = await sdk.playlists.getPlaylistItems(
    playlistId,
    undefined,
    fields,
    undefined,
    0,
  );
  const total = firstPage.total ?? firstPage.items.length;
  const pageRequests = [];
  for (let offset = firstPage.items.length; offset < total; offset += 100) {
    pageRequests.push(
      sdk.playlists.getPlaylistItems(playlistId, undefined, fields, undefined, offset),
    );
  }

  const tracks: ActualPlaylistedTrack[] = [];
  for (const item of firstPage.items) {
    tracks.push({
      ...item,
      added_by: item.added_by ? [item.added_by] : [],
    });
  }

  const remainingPages = await Promise.all(pageRequests);
  for (const page of remainingPages) {
    for (const item of page.items) {
      tracks.push({
        ...item,
        added_by: item.added_by ? [item.added_by] : [],
      });
    }
  }
  return tracks;
};

export const playlistTracksQueryOptions = (
  playlistId: string,
  sdk: ReturnType<typeof createSpotifyApi>,
  tracksLoaded: boolean,
) =>
  queryOptions({
    queryKey: ["playlistTracks", playlistId],
    enabled: !tracksLoaded,
    queryFn: sdk ? () => fetchPlaylistTracks(sdk, playlistId) : skipToken,
    select: (tracks) => weightedShuffle(tracks, 100),
  });
