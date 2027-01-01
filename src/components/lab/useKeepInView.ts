import { useEffect, type RefObject } from 'react';

const EDGE_MARGIN = 24;

/**
 * On phones a lab chart is wider than its wrapper and scrolls sideways.
 * Keeps the selected point (0–1 across the chart) inside the visible part, without moving the page.
 */
export function useKeepInView(wrapRef: RefObject<HTMLDivElement | null>, ratio: number): void {
  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = wrap?.querySelector('svg');
    if (!wrap || !svg) return;

    const align = () => {
      if (wrap.scrollWidth <= wrap.clientWidth) return;
      const svgBox = svg.getBoundingClientRect();
      const pointX =
        svgBox.left - wrap.getBoundingClientRect().left - wrap.clientLeft + ratio * svgBox.width;
      const maxX = wrap.clientWidth - EDGE_MARGIN;
      if (pointX < EDGE_MARGIN) wrap.scrollLeft += pointX - EDGE_MARGIN;
      else if (pointX > maxX) wrap.scrollLeft += pointX - maxX;
    };

    // Also runs when a collapsed lab is opened, because its wrapper goes from zero width to full width.
    const observer = new ResizeObserver(align);
    observer.observe(wrap);
    align();
    return () => observer.disconnect();
  }, [wrapRef, ratio]);
}
