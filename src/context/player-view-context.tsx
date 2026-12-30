import {
  createContext,
  createSignal,
  useContext,
  type Accessor,
  type Component,
  type ParentProps,
  type Setter,
} from "solid-js";

type PlayerViewContextType = {
  compact: Accessor<boolean>;
  setCompact: Setter<boolean>;
};

const PlayerViewContext = createContext<PlayerViewContextType>();

export const PlayerViewProvider: Component<ParentProps> = (props) => {
  const [compact, setCompact] = createSignal(false);

  return (
    <PlayerViewContext.Provider value={{ compact, setCompact }}>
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
