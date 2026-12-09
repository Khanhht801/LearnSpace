import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase.js';

export const PAGE_SIZE = 9;
const catalogCache = new Map();
const CACHE_TTL = 60_000;

function getCached(key) {
  const entry = catalogCache.get(key);
  if (entry && Date.now() - entry.time < CACHE_TTL) return entry.result;
  catalogCache.delete(key);
  return null;
}

export function useCatalog({ keyword, categoryId, sort, page, enabled }) {
  const normalizedKeyword = keyword.trim();
  const key = JSON.stringify([normalizedKeyword, categoryId ?? null, sort, page]);
  const [result, setResult] = useState(() => getCached(key) ?? { items: [], count: 0, loading: true, error: false, key });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const cached = attempt === 0 ? getCached(key) : null;
    if (cached) return;
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 20000);
    async function load() {
      setResult({ items: [], count: 0, loading: true, error: false, key });
      try {
        const { data, count, error } = await supabase.rpc('search_documents', {
          p_keyword: normalizedKeyword, p_category: categoryId ?? null, p_sort: sort,
        }, { count: 'exact' }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1).abortSignal(controller.signal);
        if (error) throw error;
        if (active) {
          const next = { items: data.map((item) => ({ ...item, description: item.description || '', coverImage: item.thumbnail_url || '/mascot-reading.png' })), count: count ?? 0, loading: false, error: false, key };
          // Bound memory use when browsing many searches; cache only published catalog results.
          catalogCache.delete(key);
          catalogCache.set(key, { time: Date.now(), result: next });
          if (catalogCache.size > 20) catalogCache.delete(catalogCache.keys().next().value);
          setResult(next);
        }
      } catch {
        if (active) setResult({ items: [], count: 0, loading: false, error: true, key });
      } finally { clearTimeout(timeout); }
    }
    load();
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [normalizedKeyword, categoryId, sort, page, enabled, attempt, key]);

  const visibleResult = (attempt === 0 ? getCached(key) : null) ?? (result.key === key ? result : { items: [], count: 0, loading: true, error: false });
  return { ...visibleResult, retry: () => setAttempt((value) => value + 1) };
}
