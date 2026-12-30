import { onCleanup, onMount, type Setter } from "solid-js";

import { createSpotifyApi } from "~/routes/player/-create-spotify";

export const createSpotifyPlayer = (
  sdk: ReturnType<typeof createSpotifyApi>,
  setPaused: Setter<boolean>,
  setReady: Setter<boolean>,
  onTrackEnded: () => Promise<void>,
) => {
  let spotifyPlayer: Spotify.Player | undefined;

  const handlePlayerStateChange = async (state: Spotify.PlaybackState | null) => {
    setPaused(state?.paused ?? false);
    const ended =
      state?.paused &&
      state.track_window.previous_tracks.some(
        (track) => track.uid === state.track_window.current_track.uid,
      );
    if (ended) {
      await onTrackEnded();
    }
  };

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
        if (!(error instanceof SyntaxError)) {
          throw error;
        }
      }
      setReady(true);
      await handlePlayerStateChange(await internalPlayer.getCurrentState());
    });
    internalPlayer.addListener("not_ready", () => {
      setReady(false);
    });
    internalPlayer.addListener("player_state_changed", handlePlayerStateChange);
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
    pausePlayback: async () => {
      await spotifyPlayer?.pause();
    },
    ensureCurrentTrack: async (trackUri: string) => {
      const state = await spotifyPlayer?.getCurrentState();
      if (state?.track_window.current_track.uri === trackUri) {
        return true;
      }

      await sdk.player.startResumePlayback("", undefined, [trackUri]);
      return false;
    },
    togglePlayback: async () => {
      await spotifyPlayer?.togglePlay();
    },
  };
};
