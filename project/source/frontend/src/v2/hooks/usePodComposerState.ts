import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';

// Setters capture their destination: an old send/upload acknowledgement may
// update its own workspace, never whichever workspace is visible by then.
// Memory-only for this mounted workspace shell; nothing private is persisted.
export function usePodComposerState<T>(scope: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [values, setValues] = useState<Record<string, T>>({});
  const setValue = useCallback<Dispatch<SetStateAction<T>>>((update) => {
    setValues((previous) => {
      const current = Object.prototype.hasOwnProperty.call(previous, scope) ? previous[scope] : initial;
      const next = typeof update === 'function' ? (update as (value: T) => T)(current) : update;
      return Object.is(current, next) ? previous : { ...previous, [scope]: next };
    });
  }, [scope, initial]);
  return [Object.prototype.hasOwnProperty.call(values, scope) ? values[scope] : initial, setValue];
}
