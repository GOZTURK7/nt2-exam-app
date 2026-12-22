import { useEffect, useRef } from 'react';

// The phone's back gesture (Android back button, Safari edge swipe) for screens that open over
// the tabs. Each open layer gets one browser history entry, so "back" closes the top layer
// instead of leaving the app; closing a layer with its own button removes its entry again.
// A home screen app on iPhone may have no back gesture: there the on-screen buttons do the job.

// Screens with their own steps (a task inside a practice, the speaking step of a lesson) take
// the back gesture first. A handler returns true when it handled it; the layer then stays open.
const handlers: (() => boolean)[] = [];

/** Lets a mounted screen handle the back gesture itself (see above). */
export function useBackHandler(handler: () => boolean) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const fn = () => ref.current();
    handlers.push(fn);
    return () => {
      const i = handlers.lastIndexOf(fn);
      if (i >= 0) handlers.splice(i, 1);
    };
  }, []);
}

/**
 * Keeps one history entry per open layer. `depth` = number of layers open now; `closeTop`
 * closes the top one. Used once, in App.
 */
export function useBackLayers(depth: number, closeTop: () => void) {
  const synced = useRef(0);  // layers that have a history entry
  const ignore = useRef(0);  // pops caused by our own history.go
  const closeRef = useRef(closeTop);
  closeRef.current = closeTop;

  useEffect(() => {
    const onPop = () => {
      if (ignore.current > 0) {
        ignore.current--;
        return;
      }
      if (synced.current === 0) return;
      for (let i = handlers.length - 1; i >= 0; i--) {
        if (handlers[i]()) {
          // Handled inside the screen: the layer stays, so it gets its entry back.
          history.pushState({ nt2Layer: synced.current }, '');
          return;
        }
      }
      synced.current--;
      closeRef.current();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (depth > synced.current) {
      for (let d = synced.current + 1; d <= depth; d++) history.pushState({ nt2Layer: d }, '');
      synced.current = depth;
    } else if (depth < synced.current) {
      // Closed with an on-screen button: take its entries off again.
      const n = synced.current - depth;
      synced.current = depth;
      ignore.current++;
      history.go(-n);
    }
  }, [depth]);
}
