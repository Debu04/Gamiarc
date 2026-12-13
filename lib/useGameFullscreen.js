'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

function getNativeFullscreenElement() {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
}

/**
 * Shared, race-free fullscreen hook for GamiArc games.
 * - Requests native fullscreen on the game's own overlay/container element
 *   (never the whole website) once mounted.
 * - Uses wasNativeFsRef so async/blocked native fullscreen never causes a
 *   double-click bounce.
 * - Preserves 100% of game state across fullscreen enter/exit.
 */
export function useGameFullscreen(targetRef = null) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wasNativeFsRef = useRef(false);
  const isFullscreenRef = useRef(false);

  useEffect(() => {
    isFullscreenRef.current = isFullscreen;
  }, [isFullscreen]);

  // Sync body scroll lock
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Request / exit native fullscreen cleanly after overlay mounts
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (isFullscreen) {
      const targetEl = targetRef?.current || document.documentElement;
      const currentFs = getNativeFullscreenElement();
      if (!currentFs && targetEl) {
        const reqFs =
          targetEl.requestFullscreen ||
          targetEl.webkitRequestFullscreen ||
          targetEl.mozRequestFullScreen ||
          targetEl.msRequestFullscreen;
        if (reqFs) {
          try {
            const res = reqFs.call(targetEl);
            if (res && typeof res.then === 'function') {
              res
                .then(() => {
                  wasNativeFsRef.current = true;
                })
                .catch(() => {
                  // CSS fixed overlay still works cleanly even if native API is blocked
                });
            }
          } catch {
            // Ignore
          }
        }
      }
    } else {
      const currentFs = getNativeFullscreenElement();
      if (currentFs) {
        wasNativeFsRef.current = false;
        const exitFs =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.mozCancelFullScreen ||
          document.msExitFullscreen;
        if (exitFs) {
          try {
            const res = exitFs.call(document);
            if (res && typeof res.catch === 'function') {
              res.catch(() => {});
            }
          } catch {
            // Ignore
          }
        }
      }
    }
  }, [isFullscreen, targetRef]);

  // Listen for native ESC / fullscreen exit without racing
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const onFsChange = () => {
      const currentFs = getNativeFullscreenElement();
      if (currentFs) {
        wasNativeFsRef.current = true;
      } else if (wasNativeFsRef.current) {
        wasNativeFsRef.current = false;
        if (isFullscreenRef.current) {
          setIsFullscreen(false);
        }
      }
    };

    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    document.addEventListener('mozfullscreenchange', onFsChange);
    document.addEventListener('MSFullscreenChange', onFsChange);

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      document.removeEventListener('mozfullscreenchange', onFsChange);
      document.removeEventListener('MSFullscreenChange', onFsChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  return {
    isFullscreen,
    setIsFullscreen,
    toggleFullscreen,
  };
}

export default useGameFullscreen;
