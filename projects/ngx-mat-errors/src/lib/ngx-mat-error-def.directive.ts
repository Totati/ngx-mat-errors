import {
  Directive,
  InjectionToken,
  type Signal,
  TemplateRef,
  inject,
  input,
} from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  type AbstractControlDirective,
} from '@angular/forms';
import { NGX_MAT_ERROR_DEF_REGISTRY } from './ngx-mat-error-def-registry';

export interface INgxMatErrorDef {
  ngxMatErrorDefFor: Signal<string | readonly string[]>;
  ngxMatErrorDefWithControl: Signal<
    AbstractControlDirective | AbstractControl | string | null | undefined
  >;
  template: TemplateRef<any>;
  control?: AbstractControl;
}

/**
 * Template context of `*ngxMatErrorDef`.
 */
export interface NgxMatErrorDefContext<T = any> {
  /** The error object of the matched validation error. */
  $implicit: T;
  /** The key of the matched validation error. */
  key: string;
  /**
   * Allows other context variables, so templates written before the context was typed keep compiling with `strictTemplates`.
   * Only `$implicit` and `key` are provided; any other variable is always `undefined`.
   * @deprecated Only `$implicit` and `key` will be allowed.
   * @breaking-change 23.0.0 Declaring any other context variable will be a compile error with `strictTemplates`.
   */
  [variable: string]: any;
}

/**
 * Lightweight injection token. When NgxMatErrorDef is not used, only this token will remain, the directive will be tree-shaken.
 */
export const NGX_MAT_ERROR_DEF = new InjectionToken<INgxMatErrorDef>(
  'NGX_MAT_ERROR_DEF',
);
@Directive({
  selector: '[ngxMatErrorDef]',
  standalone: true,
  providers: [
    {
      provide: NGX_MAT_ERROR_DEF,
      useExisting: NgxMatErrorDef,
    },
  ],
})
export class NgxMatErrorDef implements INgxMatErrorDef {
  /**
   * Specify the error key, or keys, to be used for error matching.
   * When multiple keys are given, their order sets the priority: the first key present in the control's errors is shown.
   * @required
   */
  public ngxMatErrorDefFor = input.required<string | readonly string[]>();

  /**
   * Specify the control to be used for error matching.
   * @optional
   */
  public ngxMatErrorDefWithControl = input<
    AbstractControlDirective | AbstractControl | string | null | undefined
  >();
  public readonly template = inject(TemplateRef);
  private readonly controlContainer = inject(ControlContainer, {
    optional: true,
    skipSelf: true,
  });

  static ngTemplateContextGuard(
    _dir: NgxMatErrorDef,
    ctx: unknown,
  ): ctx is NgxMatErrorDefContext {
    return true;
  }

  constructor() {
    inject(NGX_MAT_ERROR_DEF_REGISTRY, { optional: true })?.register(this);
  }

  public get control(): AbstractControl | undefined {
    const input = this.ngxMatErrorDefWithControl();
    if (typeof input === 'string') {
      return this.controlContainer?.control?.get(input) ?? undefined;
    }
    if (input instanceof AbstractControl) {
      return input;
    }
    return input?.control ?? undefined;
  }
}
