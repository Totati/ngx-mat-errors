import type { INgxMatErrorDef } from '../ngx-mat-error-def.directive';

/**
 * Returns the error keys of an `INgxMatErrorDef` as an array.
 */
export function getErrorDefKeys(def: INgxMatErrorDef): readonly string[] {
  const keys = def.ngxMatErrorDefFor();
  return typeof keys === 'string' ? [keys] : keys;
}
