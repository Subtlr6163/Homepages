import { useCallback, useEffect, useState } from "react";

import { fetchHitokoto, type HitokotoItem } from "@/lib/hitokoto";

export function useHitokoto() {
  const [item, setItem] = useState<HitokotoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const next = await fetchHitokoto();
    setItem(next);
    setFailed(!next);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { item, loading, failed, reload: load };
}
