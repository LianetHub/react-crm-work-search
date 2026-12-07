import { useState } from 'react';

const SIDEBAR_KEY = 'crm-sidebar';

export function useSidebarCollapsed(): {
  collapsed: boolean;
  toggleCollapsed: () => void;
} {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_KEY) === 'collapsed',
  );

  function toggleCollapsed(): void {
    setCollapsed((current) => {
      const next = !current;
      localStorage.setItem(SIDEBAR_KEY, next ? 'collapsed' : 'expanded');
      return next;
    });
  }

  return { collapsed, toggleCollapsed };
}
