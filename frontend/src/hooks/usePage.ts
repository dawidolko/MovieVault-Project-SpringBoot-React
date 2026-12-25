/*
 * usePage: the title, the description and the address of the page that is open, for the browser tab, the history and
 * search engines. "data" is structured data (schema.org) and is taken away when the page closes.
 */
import { useEffect } from "react";
import { useLocation } from "react-router";

const SITE = "https://movievault.dawidolko.pl";

export const usePage = (title: string | null, description?: string, data?: object | null) => {
  const { pathname } = useLocation();
  const json = data ? JSON.stringify(data) : "";

  useEffect(() => {
    if (!title) return;
    document.title = `${title} | MovieVault`;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta && description) meta.content = description;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = SITE + pathname;
  }, [title, description, pathname]);

  useEffect(() => {
    if (!json) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = json;
    document.head.append(script);
    return () => script.remove();
  }, [json]);
};
