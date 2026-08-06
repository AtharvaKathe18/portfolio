import { useCallback, useState } from "react";

/**
 * Reusable disclosure state for menus, drawers, and modals.
 *
 * Returns a memoized `toggle` so it can be passed safely to
 * event handlers without causing unnecessary re-renders.
 */
export function useDisclosure(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, open, close, toggle };
}