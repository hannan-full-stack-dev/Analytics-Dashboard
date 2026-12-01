import { useEffect } from 'react';

/**
 * Hook to update document title based on route/page
 */
export function useDocumentTitle(title: string, prependAppTitle = true) {
  useEffect(() => {
    const baseTitle = 'Analytics Dashboard';
    document.title = prependAppTitle ? `${baseTitle} | ${title}` : title;
    return () => {
      document.title = baseTitle;
    };
  }, [title, prependAppTitle]);
}