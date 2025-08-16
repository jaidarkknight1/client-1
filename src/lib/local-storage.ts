import type { Property } from "@/data/properties";

const STORAGE_KEY = 'properties';

export function savePropertiesToLocal(properties: Property[]): void {
  if (typeof window !== 'undefined') {
    const existing = getPropertiesFromLocal();
    const merged = [...existing, ...properties];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  }
}

export function getPropertiesFromLocal(): Property[] {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }
  return [];
}

export function clearPropertiesFromLocal(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}