'use client';
import { useCallback, useMemo, useState } from 'react';
import { ScrollPosition } from './scroll';

export interface AnimatedScrollHook {
  scrollTo: (target: ScrollPosition) => void;
}

export const useAnimatedScroll = (
  element: HTMLElement | null,
): AnimatedScrollHook => {
  const scrollTo = useCallback(
    (to: ScrollPosition) => {
      if (element == null) {
        return;
      }
      if (to.x === element.scrollLeft && to.y === element.scrollTop) {
        return;
      }
      element.scrollTo({ left: to.x, top: to.y, behavior: 'smooth' });
    },
    [element],
  );

  return useMemo(
    () => ({
      scrollTo: scrollTo,
    }),
    [scrollTo],
  );
};
