const PREFIX = 'coffee-calculator:'

/** The only place that touches localStorage. Failures (private mode, quota) are ignored. */
export function load(key: string, fallback: string): string {
  try {
    return localStorage.getItem(PREFIX + key) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: string): void {
  try {
    localStorage.setItem(PREFIX + key, value)
  } catch {
    // Persistence is best-effort.
  }
}
