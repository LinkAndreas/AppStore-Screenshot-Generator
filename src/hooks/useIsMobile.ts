import { useSyncExternalStore } from 'react';

/** Same breakpoint as the mobile section of src/index.css. */
const query = window.matchMedia('(max-width: 1024px)');
const subscribe = (onChange: () => void) => {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** True while the one-column layout (phones and small tablets) is shown. */
export const useIsMobile = () => useSyncExternalStore(subscribe, () => query.matches);
