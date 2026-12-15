/** Throws RangeError unless `value` is a finite number greater than zero. */
export function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number`)
  }
}

/** Throws RangeError unless `value` is a finite number, zero or greater. */
export function assertNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be zero or more`)
  }
}

/** Throws RangeError unless `value` is a whole number greater than zero. */
export function assertWholeNumber(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0 || !Number.isInteger(value)) {
    throw new RangeError(`${name} must be a whole number, 1 or more`)
  }
}
