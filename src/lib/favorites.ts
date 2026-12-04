import { useEffect, useState, useCallback } from "react";

const KEY = "qaati-favorites";
const EVT = "qaati-favorites-change";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
const write = (next: string[]) => { localStorage.setItem(KEY, JSON.stringify(next)); window.dispatchEvent(new Event(EVT)); };
export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setIds(read());
    sync();
    window.addEventListener(EVT, sync);
    return () => window.removeEventListener(EVT, sync);
  }, []);
  const toggle = useCallback((id: string) => {
    const prev = read();
    write(prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }, []);
  const add = useCallback((id: string) => { const p = read(); if (!p.includes(id)) write([...p, id]); }, []);
  const remove = useCallback((id: string) => write(read().filter((x) => x !== id)), []);
  return { ids, toggle, add, remove, has: (id: string) => ids.includes(id) };
}
