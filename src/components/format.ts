/** Formats with at most `digits` decimals and no trailing zeros. */
export function fmt(n: number, digits = 1): string {
  return String(Number(n.toFixed(digits)))
}

/** Formats with exactly two decimals, for money. */
export function fmtMoney(n: number): string {
  return n.toFixed(2)
}

/** Reads a text field; empty or invalid text becomes NaN so lib validation reports it. */
export function toNumber(raw: string): number {
  const text = raw.trim()
  return text === '' ? NaN : Number(text)
}

/** The outcome of a calculation: a value, or the message of the RangeError that lib threw. */
export type Outcome<T> = { ok: true; value: T } | { ok: false; message: string }

export function attempt<T>(compute: () => T): Outcome<T> {
  try {
    return { ok: true, value: compute() }
  } catch (err) {
    if (!(err instanceof RangeError)) throw err
    return { ok: false, message: err.message }
  }
}
