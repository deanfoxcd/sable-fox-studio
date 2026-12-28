import { useEffect } from 'react';

// Closing the tab and following a link both lose what has not been saved.
// onLeave runs when the writer chooses to leave and lose it.
export function useUnsavedWarning(unsaved: boolean, onLeave: () => void) {
  useEffect(() => {
    if (!unsaved) return;

    const beforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a[href]');
      // Links inside the text being written do not navigate
      if (!link || link.closest('[contenteditable]')) return;
      if (confirm('Leave without saving your changes?')) return onLeave();
      e.preventDefault();
      e.stopPropagation();
    };

    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', click, true);
    };
  }, [unsaved, onLeave]);
}
