import {
  createComponent,
  DestroyRef,
  EnvironmentInjector,
  inject,
  Injector,
  TemplateRef,
  Type,
} from '@angular/core';
import { NGX_MAT_ERROR_DEF_REGISTRY } from '../ngx-mat-error-def-registry';
import type { INgxMatErrorDef } from '../ngx-mat-error-def.directive';
import { getErrorDefKeys } from './get-error-def-keys';

/**
 * Creates the given component and collects the `NgxMatErrorDef` templates in its view into an error message map.
 * The templates are collected once, when the component is created.
 * The created component is destroyed together with the injector this function is called from.
 * Must be called in an injection context. The templates resolve dependencies through the injector of that context,
 * so providers of the component or directive that provides the messages are visible to them.
 * Templates are keyed by `ngxMatErrorDefFor` only: a template with multiple keys is registered under each of them,
 * `withControl` is ignored, and the last template wins for duplicate keys.
 */
export function injectErrorMessageTemplates(
  component: Type<unknown>,
): Record<string, TemplateRef<any>> {
  const defs: INgxMatErrorDef[] = [],
    elementInjector = Injector.create({
      providers: [
        {
          provide: NGX_MAT_ERROR_DEF_REGISTRY,
          useValue: { register: (def: INgxMatErrorDef) => defs.push(def) },
        },
      ],
      parent: inject(Injector),
    }),
    templateComponentRef = createComponent(component, {
      environmentInjector: inject(EnvironmentInjector),
      elementInjector,
    });
  inject(DestroyRef).onDestroy(() => templateComponentRef.destroy());
  // The defs register themselves when they are created, their inputs are set during this first change detection.
  templateComponentRef.changeDetectorRef.detectChanges();

  return Object.fromEntries(
    defs.flatMap((def) =>
      getErrorDefKeys(def).map((key) => [key, def.template] as const),
    ),
  );
}
