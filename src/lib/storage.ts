/**
 * Безопасная обёртка над localStorage.
 *
 * В приватном режиме Safari, стороннем iframe или при переполнении квоты
 * обращение к localStorage может бросить исключение. Прогресс — не критичные
 * данные, поэтому вместо падения приложения просто игнорируем ошибку.
 */

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Возвращает true, если значение удалось сохранить. */
export function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
