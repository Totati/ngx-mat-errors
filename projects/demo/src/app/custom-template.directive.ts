import {
  Component,
  Directive,
  inject,
  LOCALE_ID,
  Provider,
  ViewEncapsulation,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  errorMessagesEnFactory,
  injectErrorMessageTemplates,
  NGX_MAT_ERROR_DEFAULT_OPTIONS,
  NgxMatErrorDef,
} from 'ngx-mat-errors';
import { LANGUAGE, TRANSLATIONS } from './language';

@Component({
  encapsulation: ViewEncapsulation.None,
  template: `
    <ng-container *ngxMatErrorDef="let error; for: 'required'">
      {{ translations[language()].required }}
    </ng-container>
    <ng-container *ngxMatErrorDef="let error; for: 'minlength'">
      The minimum length is <strong>{{ error.requiredLength }}</strong> characters
    </ng-container>
  `,
  imports: [NgxMatErrorDef],
})
class ErrorTemplatesComponent {
  protected readonly translations = TRANSLATIONS;
  protected readonly language = toSignal(LANGUAGE.valueChanges, {
    initialValue: LANGUAGE.value,
  });
}

export function provideValidationMessages(): Provider {
  return {
    provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
    useFactory: () => {
      const locale = inject(LOCALE_ID),
        templates = injectErrorMessageTemplates(ErrorTemplatesComponent);
      return {
        ...errorMessagesEnFactory(locale),
        ...templates,
      };
    },
  };
}

@Directive({
  selector: '[appWithCustomTemplate]',
  providers: [provideValidationMessages()],
})
export class CustomTemplateDirective {}
