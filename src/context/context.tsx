import { makePersisted } from "@solid-primitives/storage";
import { createQuery } from "@tanstack/solid-query";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  Show,
  useContext,
  type Accessor,
  type Component,
  type JSX,
} from "solid-js";
import { createStore } from "solid-js/store";

import { LoadingSpinner } from "~/components/loading-spinner";
import { hottestNumberQueryOptions } from "~/query/hottest-number";
import { playlistTracksQueryOptions } from "~/query/playlist-tracks";
import { queryClient } from "~/queryClient";
import { createSpotifyApi } from "~/routes/player/-create-spotify";
import { createDelayedSignal } from "~/signals/createDelayedSignal";
import { createSpotifyPlayer } from "~/spotify/create-spotify-player";
import type { ActualPlaylistedTrack } from "~/spotify/types";
import { playNumber } from "~/utils";

type PersistedPlayerState = {
  version: 1;
  playlistId?: string;
  tracks?: ActualPlaylistedTrack[] | undefined;
  iterator?: number | undefined;
  countdownPending?: boolean | undefined;
};

type PlayerContextType = {
  tracks: Accessor<ActualPlaylistedTrack[] | undefined>;
  iterator: Accessor<number | undefined>;
  countdownPending: Accessor<boolean>;
  countdownComplete: Accessor<boolean>;
  showSpoilers: Accessor<boolean>;
  toggleSpoilers: () => void;
  paused: Accessor<boolean>;
  countdownDisabled: Accessor<boolean>;
  currentIndex: Accessor<number | undefined>;
  currentTracks: Accessor<ActualPlaylistedTrack[] | undefined>;
  startCountdown: () => Promise<void>;
  pausePlayback: () => Promise<void>;
  togglePlayback: () => Promise<void>;
  resetProgress: () => Promise<void>;
};

const PlayerContext = createContext<PlayerContextType>();

export const PlayerStateProvider: Component<{
  playlistId: string;
  children: JSX.Element;
}> = (props) => {
  const storageKey = "hottest-100:player";
  const [persisted, setPersisted] = makePersisted(
    createStore<PersistedPlayerState>({
      version: 1,
      playlistId: props.playlistId,
      tracks: undefined,
      iterator: undefined,
      countdownPending: false,
    }),
    { name: storageKey },
  );

  const sdk = createSpotifyApi();
  const [showSpoilers, setShowSpoilers] = createSignal(false);
  const toggleSpoilers = () => setShowSpoilers((value) => !value);
  const [paused, setPaused] = createSignal(true);
  const [playbackReady, setPlaybackReady] = createSignal(false);
  const [countdownDisabled, setCountdownDisabled] = createSignal(false);
  const tracks: Accessor<ActualPlaylistedTrack[] | undefined> = () => persisted.tracks;
  const iterator: Accessor<number | undefined> = () => persisted.iterator;
  const countdownPending: Accessor<boolean> = () => persisted.countdownPending ?? false;
  const countdownComplete: Accessor<boolean> = () => iterator() === 0;
  let needsInitialTrackCheck =
    persisted.playlistId === props.playlistId && iterator() !== undefined && iterator()! > 0;
  const delayedIterator = createDelayedSignal(iterator, 30_000);

  const currentIndex = createMemo(() => {
    if (showSpoilers()) {
      return 0;
    }

    const currentIterator = iterator();
    if (currentIterator === 0) {
      return 0;
    }

    const delayedCurrentIterator = currentIterator === undefined ? undefined : delayedIterator();
    return delayedCurrentIterator !== undefined ? delayedCurrentIterator - 1 : tracks()?.length;
  });
  const currentTracks = createMemo(() => tracks()?.slice(currentIndex()));

  let countdownLock = false;

  const countdownHandler = async () => {
    const tracksForCountdown = tracks();
    const currentIterator = iterator();
    if (countdownLock || tracksForCountdown === undefined) {
      return;
    }

    if (currentIterator !== undefined && currentIterator <= 1) {
      if (currentIterator === 1) {
        setPersisted("iterator", 0);
      }
      setPersisted("countdownPending", false);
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
      needsInitialTrackCheck = false;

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

  const tracksQuery = createQuery(() =>
    playlistTracksQueryOptions(props.playlistId, sdk, persisted.tracks !== undefined),
  );
  const {
    ensureCurrentTrack,
    pausePlayback,
    togglePlayback: toggleSpotifyPlayback,
  } = createSpotifyPlayer(sdk, setPaused, setPlaybackReady, countdownHandler);
  const togglePlayback = async () => {
    if (needsInitialTrackCheck) {
      const currentIterator = iterator();
      const expectedTrack =
        currentIterator === undefined ? undefined : tracks()?.at(currentIterator - 1);
      if (expectedTrack) {
        const alreadyPlayingTrack = await ensureCurrentTrack(expectedTrack.track.uri);
        needsInitialTrackCheck = false;
        if (!alreadyPlayingTrack) {
          return;
        }
      } else {
        needsInitialTrackCheck = false;
      }
    }

    await toggleSpotifyPlayback();
  };

  createEffect(() => {
    if (persisted.playlistId !== props.playlistId) {
      setPersisted("playlistId", props.playlistId);
      setPersisted("tracks", undefined);
      setPersisted("iterator", undefined);
      setPersisted("countdownPending", false);
    }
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
    countdownComplete,
    showSpoilers,
    toggleSpoilers,
    paused,
    countdownDisabled,
    currentIndex,
    currentTracks,
    startCountdown: countdownHandler,
    pausePlayback,
    togglePlayback,
    resetProgress: async () => {
      await pausePlayback();
      const { data: refreshedTracks } = await tracksQuery.refetch({ throwOnError: true });
      if (refreshedTracks === undefined) {
        throw new Error("Playlist tracks were not available after refetching.");
      }
      setPersisted("tracks", refreshedTracks);
      setPersisted("iterator", undefined);
      setPersisted("countdownPending", false);
      needsInitialTrackCheck = false;
    },
  };

  return (
    <PlayerContext.Provider value={value}>
      <Show when={playbackReady()} fallback={<LoadingSpinner />}>
        {props.children}
      </Show>
    </PlayerContext.Provider>
  );
};

export const usePlayerContext = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("Can't find player context");
  }
  return context;
};
