import { useCallback, useEffect, useState } from 'react';

/**
 * Load data and track loading / error state:
 *   const { data, error, loading, reload } = useApi(() => patientsApi.get(id), [id]);
 * Old responses are ignored when the dependencies change before they arrive.
 */
export function useApi(load, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true, key: '' });
  const [version, setVersion] = useState(0);
  const key = JSON.stringify(deps);

  useEffect(() => {
    let active = true;
    setState((s) => ({ data: s.key === key ? s.data : null, error: null, loading: true, key }));
    load()
      .then((data) => active && setState({ data, error: null, loading: false, key }))
      .catch((error) => active && setState({ data: null, error, loading: false, key }));
    return () => { active = false; };
  }, [key, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  // Never show data that belongs to previous dependencies, not even for one frame.
  const current = state.key === key;
  return { data: current ? state.data : null, error: current ? state.error : null, loading: !current || state.loading, reload };
}
