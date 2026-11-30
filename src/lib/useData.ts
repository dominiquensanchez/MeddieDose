import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

type State<T> = { data: T | undefined; error: unknown; loading: boolean };

/**
 * Loads data when the screen comes into view, and again each time you return to it,
 * so a list is fresh after adding or changing something on another screen.
 *
 * `load` must be stable: a module-level function, or wrapped in useCallback.
 */
export function useData<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ data: undefined, error: undefined, loading: true });

  const fetchData = useCallback(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true }));
    load()
      .then((data) => active && setState({ data, error: undefined, loading: false }))
      .catch((error) => active && setState((s) => ({ ...s, error, loading: false })));
    // Ignore a slow answer that arrives after the screen has been left.
    return () => {
      active = false;
    };
  }, [load]);

  useFocusEffect(fetchData);

  const reload = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, reload };
}
