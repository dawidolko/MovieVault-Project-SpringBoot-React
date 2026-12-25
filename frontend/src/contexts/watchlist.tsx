/*
 * watchlist.tsx: which movies the account keeps for later, read once and shared by every bookmark on the pages. Without
 * an account the first bookmark makes one (useEntry). A movie that was taken off can be put back from the message.
 */
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useEntry } from "../hooks/useEntry";
import { api, reasonOf } from "../services/api";
import type { Movie } from "../types";
import { useAuth } from "./auth";
import { useNotification } from "./notification";

export interface WatchlistItem {
  id: number;
  movieId: number;
  addedAt: string;
  movie: Movie;
}

interface WatchlistContextType {
  items: WatchlistItem[];
  loading: boolean;
  failed: boolean;
  has: (movieId: number) => boolean;
  toggle: (movie: Pick<Movie, "id" | "title">) => Promise<void>;
  reload: () => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export const WatchlistProvider = ({ children }: { children: ReactNode }) => {
  const { state } = useAuth();
  const { showNotification } = useNotification();
  const enter = useEntry();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const token = state.user?.token;

  const reload = useCallback(async () => {
    try {
      setItems((await api.get("/watchlist")).data);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      reload();
    } else {
      setItems([]);
      setLoading(false);
    }
  }, [token, reload]);

  const has = useCallback(
    (movieId: number) => items.some((item) => item.movieId === movieId),
    [items],
  );

  const add = useCallback(
    async (movie: Pick<Movie, "id" | "title">, guest: boolean) => {
      const added = () =>
        showNotification(
          "success",
          guest
            ? `${movie.title} is on your watchlist. You have a guest account until tonight.`
            : `${movie.title} is on your watchlist.`,
        );
      try {
        await api.post(`/watchlist/${movie.id}`);
        added();
      } catch (error) {
        /* The list of a new guest starts with three movies, and the one that was asked for may be among them. */
        if (guest) added();
        else
          showNotification(
            "error",
            reasonOf(error, `${movie.title} could not be added. Try again.`),
          );
      }
      await reload();
    },
    [reload, showNotification],
  );

  const toggle = useCallback(
    async (movie: Pick<Movie, "id" | "title">) => {
      const guest = !state.loggedIn;
      if (!(await enter())) return;
      if (guest || !has(movie.id)) {
        await add(movie, guest);
        return;
      }
      try {
        await api.delete(`/watchlist/${movie.id}`);
        setItems((now) => now.filter((item) => item.movieId !== movie.id));
        showNotification("info", `${movie.title} is off your watchlist.`, {
          label: "Undo",
          run: () => add(movie, false),
        });
      } catch {
        showNotification("error", `${movie.title} could not be taken off the list. Try again.`);
      }
    },
    [state.loggedIn, enter, has, add, showNotification],
  );

  const value = useMemo(
    () => ({ items, loading, failed, has, toggle, reload }),
    [items, loading, failed, has, toggle, reload],
  );
  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
};

export const useWatchlist = (): WatchlistContextType => {
  const context = useContext(WatchlistContext);
  if (!context) throw new Error("useWatchlist must be used within a WatchlistProvider");
  return context;
};
