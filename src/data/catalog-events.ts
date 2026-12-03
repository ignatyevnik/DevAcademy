let catalogVersion = 0;
const listeners = new Set<() => void>();

/** Подписка на изменения каталога (для useSyncExternalStore). */
export function subscribeCatalog(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCatalogVersion(): number {
  return catalogVersion;
}

/** Вызывается после сохранения/удаления кастомного курса. */
export function notifyCatalogChanged(): void {
  catalogVersion += 1;
  for (const listener of listeners) listener();
}
