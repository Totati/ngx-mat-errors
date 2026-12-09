# NgxMatErrors

[![npm version](https://img.shields.io/npm/v/ngx-mat-errors.svg?style=flat-square)](https://www.npmjs.com/package/ngx-mat-errors)
[![npm downloads total](https://img.shields.io/npm/dt/ngx-mat-errors.svg?style=flat-square)](https://www.npmjs.com/package/ngx-mat-errors)
[![npm downloads monthly](https://img.shields.io/npm/dm/ngx-mat-errors.svg?style=flat-square)](https://www.npmjs.com/package/ngx-mat-errors)

## What Does It Do?

NgxMatErrors provides an easy yet flexible solution for displaying error messages in a `MatFormField`.

## Try It

See it in action on [StackBlitz](https://stackblitz.com/edit/ngx-mat-errors-angular-21?file=src%2Fapp%2Fapp.component.html).

## How to Use It

Install `ngx-mat-errors` in your project:

```sh
npm install ngx-mat-errors
```

Provide `NGX_MAT_ERROR_CONFIG_EN` (or your custom error messages) in your application.

```typescript
import { NGX_MAT_ERROR_CONFIG_EN } from "ngx-mat-errors";

bootstrapApplication(App, {
  providers: [NGX_MAT_ERROR_CONFIG_EN],
}).catch((err) => console.error(err));
```

Import `NgxMatErrors` or `NgxMatErrorsModule` in your component.

```typescript
import { NgxMatErrors } from "ngx-mat-errors";

@Component({
  ...,
  imports: [
    ...,
    NgxMatErrors
  ],
})
export class App {}
```

Add `[ngx-mat-errors]` to your `mat-error` in your `mat-form-field`.

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput [formControl]="control" />
  <mat-error ngx-mat-errors></mat-error>
</mat-form-field>
```

### Outside a `MatFormField` or Override the Control

`ngx-mat-errors` can be used as an `input()` to assign a control manually.

#### Reactive Forms

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput [formControl]="control" autocomplete="off" />
</mat-form-field>
<mat-error [ngx-mat-errors]="control"></mat-error>
```

#### Template-Driven Forms

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput #control="ngModel" [(ngModel)]="input" autocomplete="off" />
</mat-form-field>
<mat-error [ngx-mat-errors]="control"></mat-error>
```

### Multiple Controls

It can display errors for multiple controls, one at a time. The order of the controls is important; the first control with an error will be displayed.

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <mat-date-range-input [rangePicker]="dateRangePicker">
    <input matStartDate [formControl]="startControl" />
    <input matEndDate [formControl]="endControl" />
  </mat-date-range-input>
  <mat-date-range-picker #dateRangePicker></mat-date-range-picker>
  <mat-error [ngx-mat-errors]="[startControl, endControl]"></mat-error>
</mat-form-field>
```

#### `NgxMatErrorsForDateRangePicker` Directive

```typescript
import { NgxMatErrorsForDateRangePicker } from "ngx-mat-errors";
```

You can use the `[forDateRangePicker]` standalone directive to display errors for the `MatDateRangePicker` component. The directive assigns the controls used in the `MatDateRangeInput` to the `NgxMatErrors` component.

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <mat-date-range-input [rangePicker]="dateRangePicker">
    <input matStartDate formControlName="start" />
    <input matEndDate formControlName="end" />
  </mat-date-range-input>
  <mat-date-range-picker #dateRangePicker></mat-date-range-picker>
  <mat-error ngx-mat-errors forDateRangePicker></mat-error>
</mat-form-field>
```

You can easily create directives like this to display errors in a `MatFormField` with multiple controls, look for the implementation of `NgxMatErrorsForDateRangePicker`.

## Customize

There are two ways to customize your error messages.

### Injection Token

There is the `NGX_MAT_ERROR_DEFAULT_OPTIONS` injection token. You can provide it with `useClass` or `useFactory` and customize your error messages globally.

This example changes only the `min` error message.

```typescript
import {
  errorMessagesEnFactory,
  NGX_MAT_ERROR_DEFAULT_OPTIONS
} from 'ngx-mat-errors';
import { FactoryProvider, LOCALE_ID } from '@angular/core';

export const NGX_MAT_ERROR_DEFAULT_CONFIG: FactoryProvider = {
  useFactory: (locale: string) => ({
    ...errorMessagesEnFactory(locale),
    min: (error: MinError) =>
      `Min value is ${error.min}, actual is ${error.actual}`,
  }),
  provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
  deps: [LOCALE_ID],
};

bootstrapApplication(App, {
  providers: [NGX_MAT_ERROR_DEFAULT_CONFIG],
}).catch((err) => console.error(err));
```

You can provide an `Observable<ErrorMessages>` or a `Signal<ErrorMessages>` too, which allows changes of error messages. This comes in handy when your app supports JIT localization with libraries like `@ngx-translate`.

```typescript
import {
  NGX_MAT_ERROR_DEFAULT_OPTIONS
} from 'ngx-mat-errors';
import { FactoryProvider, LOCALE_ID } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, startWith, map } from 'rxjs';

export const NGX_MAT_ERROR_DEFAULT_CONFIG: FactoryProvider = {
  useFactory: (
    locale: string,
    translateService: TranslateService
  ): Observable<ErrorMessages> => translateService.onLangChange.pipe(
    startWith(null),
    map(() => ({
      required: translateService.instant('core.validations.required'),
      minlength: (error: MinError) => translateService.instant('core.validations.minlength', error),
      ...
    }))
  ),
  provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
  deps: [LOCALE_ID, TranslateService],
};
```

#### Templates as Default Messages

An error message can also be a `TemplateRef`. It is rendered with the error object as its context (`let error`), so default messages can contain markup, not only text.

The easiest way to create these templates is `injectErrorMessageTemplates`. Write the templates with `*ngxMatErrorDef` in a component. The function creates the component and returns the templates in its view, including its child components, keyed by the error they are for. The templates are collected once, when the component is created.

```typescript
import { Component, LOCALE_ID, inject, type FactoryProvider } from '@angular/core';
import {
  errorMessagesEnFactory,
  injectErrorMessageTemplates,
  NGX_MAT_ERROR_DEFAULT_OPTIONS,
  NgxMatErrorDef,
} from 'ngx-mat-errors';

@Component({
  template: `
    <ng-container *ngxMatErrorDef="let error; for: 'minlength'">
      The minimum length is <strong>{{ error.requiredLength }}</strong> characters
    </ng-container>
  `,
  imports: [NgxMatErrorDef],
})
class ErrorTemplates {}

export const NGX_MAT_ERROR_DEFAULT_CONFIG: FactoryProvider = {
  provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
  useFactory: () => ({
    ...errorMessagesEnFactory(inject(LOCALE_ID)),
    ...injectErrorMessageTemplates(ErrorTemplates),
  }),
};
```

`injectErrorMessageTemplates` must be called in an injection context, such as a provider factory. The created component is destroyed together with the injector it was called from.

Templates provided this way are matched by error key only. `withControl` is ignored, and if two templates are for the same error, the last one wins.

#### Providing Messages Locally

`NGX_MAT_ERROR_DEFAULT_OPTIONS` doesn't have to be global. Provide it in a component or directive, and every `ngx-mat-errors` inside it uses those messages, while the rest of the app keeps the global ones. In this case, the component created by `injectErrorMessageTemplates` is destroyed together with the component or directive that provides the messages, and its templates can inject anything provided there or by its ancestors (for example a locally provided translation service used by a pipe).

```typescript
@Directive({
  selector: '[appCustomErrors]',
  providers: [NGX_MAT_ERROR_DEFAULT_CONFIG],
})
export class CustomErrors {}
```

```html
<div appCustomErrors>
  <mat-form-field>
    <mat-label>Label</mat-label>
    <input type="text" matInput [formControl]="control" />
    <mat-error ngx-mat-errors></mat-error>
  </mat-form-field>
</div>
```

### \*ngxMatErrorDef

You can customize your error messages even more with the `*ngxMatErrorDef` directive.

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput [formControl]="control1" />
  <mat-error ngx-mat-errors>
    <span *ngxMatErrorDef="let error; for: 'pattern'"> Only digits are allowed, up to 12 digits. </span>
    <ng-container *ngxMatErrorDef="let error; for: 'min'"> The minimum value is {{ error.min }}. </ng-container>
  </mat-error>
</mat-form-field>
```

#### Multiple Errors in One Definition

One `*ngxMatErrorDef` can handle several errors: pass an array of error keys to `for`. The order of the keys sets the priority: if the control has more than one of them, the first listed key is shown. The matched key is available in the template as `key`.

```html
<mat-error ngx-mat-errors>
  <ng-container *ngxMatErrorDef="let error; for: ['minlength', 'maxlength']; let key = key">
    The length must be {{ key === 'minlength' ? 'at least' : 'at most' }} {{ error.requiredLength }} characters.
  </ng-container>
</mat-error>
```

With `injectErrorMessageTemplates`, a definition with multiple keys is registered under each of its keys. `key` is passed to templates used as default messages too.

> [!WARNING]
> **Breaking change in 23.0.0:** the template context of `*ngxMatErrorDef` is typed as `NgxMatErrorDefContext`, which only provides `$implicit` and `key`. Other context variables are deprecated: they are always `undefined`, and from 23.0.0 declaring them (e.g. `let control = control`) will be a compile error with `strictTemplates`.

When used with multiple controls, you can specify the control for which the error message is intended.

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <mat-date-range-input [rangePicker]="dateRangePicker">
    <input matStartDate formControlName="start" />
    <input matEndDate [formControl]="endControl" />
  </mat-date-range-input>
  <mat-date-range-picker #dateRangePicker></mat-date-range-picker>
  <mat-error ngx-mat-errors forDateRangePicker>
    <span *ngxMatErrorDef="let error; for: 'required', withControl: 'start'">Start date is required.</span>
    <span *ngxMatErrorDef="let error; for: 'required', withControl: endControl">End date is required.</span>
  </mat-error>
</mat-form-field>
```

## Compatibility

- `@angular/core: ^21.0.0 || ^22.0.0`
- `@angular/material: ^21.0.0 || ^22.0.0`

### Reactive Forms

#### Errors Inside a `MatFormField`

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput [formControl]="control" />
  <mat-error ngx-mat-errors></mat-error>
</mat-form-field>
```

#### Errors Outside a `MatFormField`

```html
<mat-error [ngx-mat-errors]="control"></mat-error>
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput [formControl]="control" />
</mat-form-field>
```

#### Errors for Multiple Controls

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <mat-date-range-input [rangePicker]="dateRangePicker">
    <input matStartDate [formControl]="startControl" />
    <input matEndDate [formControl]="endControl" />
  </mat-date-range-input>
  <mat-date-range-picker #dateRangePicker></mat-date-range-picker>
  <mat-error [ngx-mat-errors]="[startControl, endControl]"></mat-error>
</mat-form-field>
```

### Template-Driven Forms

#### Errors Inside a `MatFormField`

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput [(ngModel)]="value" />
  <mat-error ngx-mat-errors></mat-error>
</mat-form-field>
```

#### Errors Outside a `MatFormField`

```html
<mat-error [ngx-mat-errors]="control"></mat-error>
<mat-form-field>
  <mat-label>Label</mat-label>
  <input type="text" matInput #control="ngModel" [(ngModel)]="value" />
</mat-form-field>
```

#### Errors for Multiple Controls

```html
<mat-form-field>
  <mat-label>Label</mat-label>
  <mat-date-range-input [rangePicker]="dateRangePicker">
    <input matStartDate #startControl="ngModel" [(ngModel)]="start" />
    <input matEndDate #endControl="ngModel" [(ngModel)]="end" />
  </mat-date-range-input>
  <mat-date-range-picker #dateRangePicker></mat-date-range-picker>
  <mat-error [ngx-mat-errors]="[startControl, endControl]"></mat-error>
</mat-form-field>
```

## Development

### Library Build / NPM Package

Run `npm run develop` to build the library and generate an NPM package. The build artifacts will be stored in the `dist/ngx-mat-errors` folder.

### Development Server

Run `npm start` for a dev server. Navigate to `http://localhost:4202/`. The app will automatically reload if you change any of the source files.
