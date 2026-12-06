import { InjectionToken } from '@angular/core';
import type { INgxMatErrorDef } from './ngx-mat-error-def.directive';

/**
 * Collects the `NgxMatErrorDef`s created under an injector. Used by `injectErrorMessageTemplates`.
 * Internal, not part of the public API.
 */
export interface NgxMatErrorDefRegistry {
  register(def: INgxMatErrorDef): void;
}

export const NGX_MAT_ERROR_DEF_REGISTRY =
  new InjectionToken<NgxMatErrorDefRegistry>('NGX_MAT_ERROR_DEF_REGISTRY');
