import type { AbstractControl } from '@angular/forms';
import type { INgxMatErrorDef } from '../ngx-mat-error-def.directive';
import type { ErrorMessages } from '../types';
import { getErrorDefKeys } from './get-error-def-keys';

export interface ErrorMatch {
  /** The matched error key. */
  key: string;
  /** The matched custom error definition, if the error is not handled by the default messages. */
  def?: INgxMatErrorDef;
}

/**
 * Finds the error key and the custom error definition for a control.
 * Custom error definitions take precedence over default messages, in the order they are declared.
 * Within a definition with multiple keys, the order of its keys sets the priority.
 */
export function findErrorForControl(
  control: AbstractControl,
  messages: ErrorMessages,
  customErrorMessages: readonly INgxMatErrorDef[],
): ErrorMatch | undefined {
  const errors = control.errors!;
  for (const def of customErrorMessages) {
    if (def.control && def.control !== control) {
      continue;
    }
    const key = getErrorDefKeys(def).find((key) => Object.hasOwn(errors, key));
    if (key !== undefined) {
      return { key, def };
    }
  }
  const key = Object.keys(errors).find((key) => key in messages);
  return key === undefined ? undefined : { key };
}
