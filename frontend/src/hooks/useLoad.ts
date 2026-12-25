/*
 * useLoad: reads something from the API for a page and says whether it is still loading or has failed. An answer to an
 * older question never replaces the answer to the newer one. While a new question is on its way the old data stays.
 */
import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

type Failure = "missing" | "failed";

export const useLoad = <Data>(url: string | null, params?: object) => {
  const [data, setData] = useState<Data | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(0);
  const key = JSON.stringify(params ?? {});

  useEffect(() => {
    if (!url) return;
    let current = true;
    setLoading(true);
    api
      .get(url, JSON.parse(key))
      .then((answer) => {
        if (!current) return;
        setData(answer.data);
        setFailure(null);
      })
      .catch((error) => {
        if (!current) return;
        setData(null);
        setFailure(error.response?.status === 404 ? "missing" : "failed");
      })
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [url, key, round]);

  const reload = useCallback(() => setRound((number) => number + 1), []);
  return { data, setData, failure, loading, reload };
};
