import {
  createContext,
  createMemo,
  createSignal,
  useContext,
  type Accessor,
  type Component,
  type ParentProps,
  type Setter,
} from "solid-js";

type PlayerView = "list" | "compact-list";

type PlayerViewContextType = {
  view: () => PlayerView;
  setView: Setter<PlayerView>;
  showAlbumArt: Accessor<boolean>;
};

const PlayerViewContext = createContext<PlayerViewContextType>();

export const PlayerViewProvider: Component<ParentProps> = (props) => {
  const [view, setView] = createSignal<PlayerView>("list");
  const showAlbumArt = createMemo(() => view() === "list");

  return (
    <PlayerViewContext.Provider value={{ view, setView, showAlbumArt }}>
      {props.children}
    </PlayerViewContext.Provider>
  );
};

export const usePlayerViewContext = () => {
  const context = useContext(PlayerViewContext);
  if (!context) {
    throw new Error("Can't find player view context");
  }
  return context;
};
