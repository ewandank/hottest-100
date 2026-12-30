import { onCleanup, onMount, type Setter } from "solid-js";

import { createSpotifyApi } from "~/routes/player/-create-spotify";

export const createSpotifyPlayer = (
  sdk: ReturnType<typeof createSpotifyApi>,
  setPaused: Setter<boolean>,
  onTrackEnded: () => Promise<void>,
) => {
  let spotifyPlayer: Spotify.Player | undefined;

  const initializePlayer = () => {
    const internalPlayer = new window.Spotify.Player({
      name: "Hottest 100 Player",
      getOAuthToken: async (cb) => {
        const token = await sdk.getAccessToken();
        if (token) {
          cb(token.access_token);
        }
      },
      volume: 1,
    });
    spotifyPlayer = internalPlayer;
    void internalPlayer.connect();
    internalPlayer.addListener("ready", async ({ device_id }) => {
      await sdk.player.transferPlayback([device_id]);
      try {
        await sdk.player.setRepeatMode("off", device_id);
      } catch (error) {
        if (error instanceof SyntaxError) {
          return;
        }
        throw error;
      }
    });
    internalPlayer.addListener("player_state_changed", async (state) => {
      setPaused(state?.paused ?? false);
      const ended =
        state.paused &&
        state.track_window.previous_tracks.some(
          (track) => track.uid === state.track_window.current_track.uid,
        );
      if (ended) {
        await onTrackEnded();
      }
    });
  };

  onMount(() => {
    if (window.Spotify) {
      initializePlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initializePlayer;
    }
  });

  onCleanup(() => {
    spotifyPlayer?.disconnect();
  });

  return {
    togglePlayback: async () => {
      await spotifyPlayer?.togglePlay();
    },
  };
};
