import { makePersisted } from "@solid-primitives/storage";
import { createQuery, skipToken } from "@tanstack/solid-query";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  useContext,
  type Accessor,
  type Component,
  type JSX,
  type Setter,
} from "solid-js";
import { createStore } from "solid-js/store";

import { hottestNumberQueryOptions } from "~/query/hottest-number";
import { queryClient } from "~/queryClient";
import { createSpotifyApi } from "~/routes/player/-create-spotify";
import { createDelayedSignal } from "~/signals/createDelayedSignal";
import type { ActualPlaylistedTrack } from "~/types/spotify";
import { playNumber } from "~/utils";
import { weightedShuffle } from "~/weighted-shuffle";

type PlayerView = "list" | "compact-list";

type PersistedPlayerState = {
  version: 1;
  tracks?: ActualPlaylistedTrack[] | undefined;
  iterator?: number | undefined;
  countdownPending?: boolean | undefined;
};

type PlayerContextType = {
  tracks: Accessor<ActualPlaylistedTrack[] | undefined>;
  iterator: Accessor<number | undefined>;
  countdownPending: Accessor<boolean>;
  showSpoilers: Accessor<boolean>;
  setShowSpoilers: Setter<boolean>;
  view: Accessor<PlayerView>;
  setView: Setter<PlayerView>;
  paused: Accessor<boolean>;
  countdownDisabled: Accessor<boolean>;
  listCurrentIndex: Accessor<number | undefined>;
  statsCurrentIndex: Accessor<number | undefined>;
  currentTracks: Accessor<ActualPlaylistedTrack[] | undefined>;
  startCountdown: () => Promise<void>;
  togglePlayback: () => Promise<void>;
  resetProgress: () => void;
};

const PlayerContext = createContext<PlayerContextType>();

export const PlayerStateProvider: Component<{
  playlistId: string;
  children: JSX.Element;
}> = (props) => {
  const storageKey = `hottest-100:player:${props.playlistId}`;
  const [persisted, setPersisted] = makePersisted(
    createStore<PersistedPlayerState>({
      version: 1,
      tracks: undefined,
      iterator: undefined,
      countdownPending: false,
    }),
    { name: storageKey },
  );

  const sdk = createSpotifyApi();
  const [showSpoilers, setShowSpoilers] = createSignal(false);
  const [view, setView] = createSignal<PlayerView>("list");
  const [paused, setPaused] = createSignal(true);
  const [countdownDisabled, setCountdownDisabled] = createSignal(false);
  const tracks: Accessor<ActualPlaylistedTrack[] | undefined> = () => persisted.tracks;
  const iterator: Accessor<number | undefined> = () => persisted.iterator;
  const countdownPending: Accessor<boolean> = () => persisted.countdownPending ?? false;
  const delayedIterator = createDelayedSignal(iterator, 30_000);

  const listCurrentIndex = createMemo(() => (showSpoilers() ? 0 : delayedIterator()));
  const statsCurrentIndex = createMemo(() => {
    if (showSpoilers()) {
      return 0;
    }

    const currentIterator = delayedIterator();
    return currentIterator !== undefined ? currentIterator - 1 : tracks()?.length;
  });
  const currentTracks = createMemo(() => tracks()?.slice(statsCurrentIndex()));

  const tracksQuery = createQuery(() => ({
    queryKey: ["shuffledTracks", props.playlistId],
    enabled: persisted.tracks === undefined,
    queryFn: sdk
      ? async () => {
          const fields =
            "items(added_by(id),track(name,album(images,release_date),artists(name),uri,duration_ms,explicit,external_ids(isrc))),total";
          const firstPage = await sdk.playlists.getPlaylistItems(
            props.playlistId,
            undefined,
            fields,
            undefined,
            0,
          );
          const total = firstPage.total ?? firstPage.items.length;
          const remainingPages = await Promise.all(
            Array.from(
              { length: Math.max(0, Math.ceil((total - firstPage.items.length) / 100)) },
              (_, index) =>
                sdk.playlists.getPlaylistItems(
                  props.playlistId,
                  undefined,
                  fields,
                  undefined,
                  firstPage.items.length + index * 100,
                ),
            ),
          );
          return weightedShuffle(
            [firstPage, ...remainingPages].flatMap(({ items }) =>
              items.map((item) => ({
                ...item,
                added_by: item.added_by ? [item.added_by] : [],
              })),
            ),
            100,
          );
        }
      : skipToken,
  }));

  let spotifyPlayer: Spotify.Player | undefined;
  let countdownLock = false;

  const countdownHandler = async () => {
    const tracksForCountdown = tracks();
    const currentIterator = iterator();
    if (
      countdownLock ||
      tracksForCountdown === undefined ||
      (currentIterator !== undefined && currentIterator <= 0)
    ) {
      return;
    }

    const numberToPlay =
      currentIterator === undefined ? tracksForCountdown.length : currentIterator - 1;
    countdownLock = true;
    setPersisted("countdownPending", true);
    setCountdownDisabled(true);
    try {
      const audioBlob = await queryClient.query(hottestNumberQueryOptions(numberToPlay));
      await playNumber(audioBlob);

      await sdk.player.startResumePlayback("", undefined, [
        tracksForCountdown.at(numberToPlay - 1)?.track.uri ?? "",
      ]);

      setPersisted(
        "iterator",
        currentIterator === undefined
          ? tracksForCountdown.length
          : (previous) => (previous !== undefined ? previous - 1 : undefined),
      );
      setPersisted("countdownPending", false);

      const nextIterator = numberToPlay - 1;
      if (nextIterator > 0) {
        void queryClient.query(hottestNumberQueryOptions(nextIterator));
      }
    } finally {
      setCountdownDisabled(false);
      countdownLock = false;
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
        await countdownHandler();
      }
    });
  };

  const togglePlayback = async () => {
    await spotifyPlayer?.togglePlay();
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

  createEffect(() => {
    const fetchedTracks = tracksQuery.data;
    if (persisted.tracks === undefined && fetchedTracks !== undefined) {
      setPersisted("tracks", fetchedTracks);
    }
  });

  const value: PlayerContextType = {
    tracks,
    iterator,
    countdownPending,
    showSpoilers,
    setShowSpoilers,
    view,
    setView,
    paused,
    countdownDisabled,
    listCurrentIndex,
    statsCurrentIndex,
    currentTracks,
    startCountdown: countdownHandler,
    togglePlayback,
    resetProgress: () => {
      setPersisted("iterator", undefined);
      setPersisted("countdownPending", false);
    },
  };

  return <PlayerContext.Provider value={value}>{props.children}</PlayerContext.Provider>;
};

export const usePlayerContext = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("Can't find player context");
  }
  return context;
};
