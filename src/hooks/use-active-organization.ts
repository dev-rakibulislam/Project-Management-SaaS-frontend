"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "activeOrganizationId";
const CHANGE_EVENT = "active-organization-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot() {
  return null;
}

export function useActiveOrganizationId() {
  const activeOrganizationId = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setActiveOrganizationId = useCallback((organizationId: string) => {
    localStorage.setItem(STORAGE_KEY, organizationId);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const clearActiveOrganizationId = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return {
    activeOrganizationId,
    setActiveOrganizationId,
    clearActiveOrganizationId,
  };
}
