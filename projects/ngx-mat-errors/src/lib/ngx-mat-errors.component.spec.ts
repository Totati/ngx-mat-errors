import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  type Provider,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatErrorHarness } from '@angular/material/form-field/testing';
import { MatInputModule } from '@angular/material/input';
import { MatInputHarness } from '@angular/material/input/testing';
import {
  injectErrorMessageTemplates,
  NGX_MAT_ERROR_DEFAULT_OPTIONS,
  NgxMatErrorDef,
  NgxMatErrorsModule,
  type ErrorMessages,
} from 'ngx-mat-errors';
import { BehaviorSubject, delay, of } from 'rxjs';
import type { LengthError } from './types';

const defaultProviders: Provider[] = [
  {
    provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
    useValue: {
      required: 'required',
      minlength: (error: LengthError) =>
        `${error.actualLength} ${error.requiredLength}`,
      email: 'email',
    },
  },
];

const defaultImports = [
  ReactiveFormsModule,
  MatFormFieldModule,
  MatInputModule,
  NgxMatErrorsModule,
];

function createControl(value: string) {
  return new FormControl(value, [Validators.minLength(3), Validators.email]);
}

function updateControlValidators(control: FormControl) {
  control.setValidators([Validators.email, Validators.minLength(3)]);
  control.updateValueAndValidity();
}

describe('NgxMatErrors', () => {
  let loader: HarnessLoader;

  describe('out of MatFormField', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `<mat-error ngx-mat-errors></mat-error>`,
    })
    class NgxMatErrorWithoutControl {}

    it('should not render anything when no control is connected', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithoutControl);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error [ngx-mat-errors]="input"></mat-error>
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control" #input="matInput" />
        </mat-form-field>
      `,
    })
    class NgxMatErrorWithoutDefWithControl {
      control = createControl('12');
    }

    it('should render error control is connected manually', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithoutDefWithControl);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('2 3');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `<mat-error [ngx-mat-errors]="control"></mat-error>`,
    })
    class NgxMatErrorWithControlSetError {
      control = new FormControl('');
    }

    it('should update error message when setErrors is used', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithControlSetError);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);
      fixture.componentInstance.control.setErrors({
        required: true,
      });

      expect(await matError.getText()).toBe('required');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error
          [ngx-mat-errors]="isControlOneSelected ? input1 : input2"
        ></mat-error>
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control1" #input1="matInput" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control2" #input2="matInput" />
        </mat-form-field>
      `,
    })
    class NgxMatErrorWithControlChange {
      control1 = createControl('12');
      control2 = createControl('123');
      @Input()
      isControlOneSelected = true;
    }

    it('should handle control change', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithControlChange);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('2 3');

      fixture.componentRef.setInput('isControlOneSelected', false);
      await fixture.whenStable();

      expect(await matError.getText()).toBe('email');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error
          [ngx-mat-errors]="isControlOneSelected ? input1 : undefined"
        ></mat-error>
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control1" #input1="matInput" />
        </mat-form-field>
      `,
    })
    class NgxMatErrorWithControlRemoved {
      control1 = createControl('12');
      @Input()
      isControlOneSelected = true;
    }

    it('should clear error when connected control is removed', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithControlRemoved);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('2 3');
      fixture.componentRef.setInput('isControlOneSelected', false);
      await fixture.whenStable();

      expect(await matError.getText()).toBe('');
    });
  });

  describe('with multiple controls', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error [ngx-mat-errors]="[control1, control2]"></mat-error>
        <mat-error [ngx-mat-errors]="[control2, control1]"></mat-error>
      `,
    })
    class NgxMatErrorWithMultipleControls {
      control1 = createControl('12');
      control2 = createControl('123');
    }

    it('should render error from the first control', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithMultipleControls);
      fixture.detectChanges();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const [matError1, matError2] =
        await loader.getAllHarnesses(MatErrorHarness);
      expect(await matError1.getText()).toBe('2 3');
      expect(await matError2.getText()).toBe('email');

      const { control1, control2 } = fixture.componentInstance;

      control1.setValue('123');
      control2.setValue('12');

      expect(await matError1.getText()).toBe('email');
      expect(await matError2.getText()).toBe('2 3');

      control1.setValue('123@test.io');

      expect(await matError1.getText()).toBe('2 3');
      expect(await matError2.getText()).toBe('2 3');

      control2.setValue('123@test.io');

      expect(await matError1.getText()).toBe('');
      expect(await matError2.getText()).toBe('');
    });
  });

  describe('without ngxMatErrorDef', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control" />
          <mat-error ngx-mat-errors></mat-error>
        </mat-form-field>
      `,
    })
    class NgxMatErrorWithoutDef {
      control = createControl('12');
    }

    let fixture: ComponentFixture<NgxMatErrorWithoutDef>;
    beforeEach(async () => {
      fixture = TestBed.createComponent(NgxMatErrorWithoutDef);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
    });

    it('should not display error message initially', async () => {
      const matError = await loader.getHarnessOrNull(MatErrorHarness);
      expect(matError).toBeNull();
    });

    it('should display only one error message when control is touched and invalid', async () => {
      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();
      const matErrors = await loader.getAllHarnesses(MatErrorHarness);
      expect(matErrors.length).toBe(1);
    });

    it('should call the error transform function', async () => {
      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();
      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('2 3');
    });

    it('should display errors in the order of Validators', async () => {
      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();
      const matError = await loader.getHarness(MatErrorHarness);
      await matInput.setValue('asd');
      expect(await matError.getText()).toBe('email');

      updateControlValidators(fixture.componentInstance.control);
      await matInput.setValue('as');
      expect(await matError.getText()).toBe('email');
    });
  });

  describe('with ngxMatErrorDef', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control" />
          <mat-error ngx-mat-errors>
            <span *ngxMatErrorDef="let error; for: 'minlength'"
              >{{ error.actualLength }} {{ error.requiredLength }} def</span
            >
            <span *ngxMatErrorDef="let error; for: 'email'"> email def </span>
          </mat-error>
        </mat-form-field>
      `,
    })
    class NgxMatErrorsWithErrorDef {
      control = createControl('12');
    }

    let fixture: ComponentFixture<NgxMatErrorsWithErrorDef>;
    beforeEach(async () => {
      fixture = TestBed.createComponent(NgxMatErrorsWithErrorDef);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
    });
    it('should not display error message initially', async () => {
      const matError = await loader.getHarnessOrNull(MatErrorHarness);
      expect(matError).toBeNull();
    });

    it('should display only one error message when control is touched and invalid', async () => {
      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();
      const matErrors = await loader.getAllHarnesses(MatErrorHarness);
      expect(matErrors.length).toBe(1);
    });

    it('should display errors in the order of ngxMatErrorDef not the validators', async () => {
      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('2 3 def');

      await matInput.setValue('asd');
      expect(await matError.getText()).toBe('email def');

      updateControlValidators(fixture.componentInstance.control);
      expect(await matError.getText()).toBe('email def');

      await matInput.setValue('as');
      expect(await matError.getText()).toBe('2 3 def');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control" />
          <mat-error ngx-mat-errors>
            @if (isCustomMinLength1Visible) {
              <span *ngxMatErrorDef="let error; for: 'minlength'"
                >minLength 1</span
              >
            }
            @if (isCustomMinLength2Visible) {
              <span *ngxMatErrorDef="let error; for: 'minlength'"
                >minLength 2</span
              >
            }
          </mat-error>
        </mat-form-field>
      `,
    })
    class NgxMatErrorsWithErrorDefChange {
      control = createControl('12');
      @Input()
      isCustomMinLength1Visible = false;
      @Input()
      isCustomMinLength2Visible = false;
    }

    it('should handle ngxMatErrorDef change', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorsWithErrorDefChange);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('2 3');

      fixture.componentRef.setInput('isCustomMinLength2Visible', true);
      fixture.detectChanges();

      expect(await matError.getText()).toBe('minLength 2');

      fixture.componentRef.setInput('isCustomMinLength1Visible', true);
      fixture.detectChanges();

      expect(await matError.getText()).toBe('minLength 1');

      fixture.componentRef.setInput('isCustomMinLength1Visible', false);
      fixture.detectChanges();

      expect(await matError.getText()).toBe('minLength 2');
    });
  });

  describe('with multi-key ngxMatErrorDef', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error [ngx-mat-errors]="control">
          <span
            *ngxMatErrorDef="
              let error;
              for: ['required', 'requiredTrue', 'pattern'];
              let key = key
            "
            >def {{ key }}</span
          >
        </mat-error>
      `,
    })
    class NgxMatErrorsWithMultiKeyDef {
      control = new FormControl('');
    }

    let fixture: ComponentFixture<NgxMatErrorsWithMultiKeyDef>;
    let control: FormControl;
    beforeEach(async () => {
      fixture = TestBed.createComponent(NgxMatErrorsWithMultiKeyDef);
      control = fixture.componentInstance.control;
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
    });

    it('should render the def for any of its keys', async () => {
      const matError = await loader.getHarness(MatErrorHarness);

      control.setErrors({
        pattern: { requiredPattern: '^a$', actualValue: 'b' },
      });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def pattern');

      control.setErrors({ required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def required');
    });

    it('should prioritize the keys in the order they are listed', async () => {
      const matError = await loader.getHarness(MatErrorHarness);

      control.setErrors({
        pattern: { requiredPattern: '^a$', actualValue: 'b' },
        requiredTrue: true,
      });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def requiredTrue');
    });

    it('should update when only the matched key changes', async () => {
      const matError = await loader.getHarness(MatErrorHarness);

      control.setErrors({ required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def required');

      control.setErrors({ requiredTrue: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def requiredTrue');
    });

    it('should fall back to the default messages for other keys', async () => {
      const matError = await loader.getHarness(MatErrorHarness);

      control.setErrors({ email: true, required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def required');

      control.setErrors({ email: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('email');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error [ngx-mat-errors]="control">
          <span *ngxMatErrorDef="let error; for: ['toString', 'constructor']"
            >inherited</span
          >
        </mat-error>
      `,
    })
    class NgxMatErrorsWithInheritedKeyDef {
      control = new FormControl('');
    }

    it('should not match keys inherited by the errors object', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorsWithInheritedKeyDef);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);

      fixture.componentInstance.control.setErrors({ required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('required');
    });

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-error [ngx-mat-errors]="[control1, control2]">
          <span
            *ngxMatErrorDef="
              let error;
              for: ['required', 'email'];
              withControl: control2;
              let key = key
            "
            >def {{ key }}</span
          >
        </mat-error>
      `,
    })
    class NgxMatErrorsWithMultiKeyDefWithControl {
      control1 = new FormControl('');
      control2 = new FormControl('');
    }

    it('should only match the control given by withControl', async () => {
      const fixture = TestBed.createComponent(
        NgxMatErrorsWithMultiKeyDefWithControl,
      );
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);
      const { control1, control2 } = fixture.componentInstance;

      control1.setErrors({ required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('required');

      control1.setErrors(null);
      control2.setErrors({ email: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('def email');
    });

    @Component({
      template: `
        <ng-template
          ngxMatErrorDef
          let-key="key"
          [ngxMatErrorDefFor]="['required', 'email']"
          >template {{ key }}</ng-template
        >
      `,
      imports: [NgxMatErrorDef],
    })
    class MultiKeyErrorTemplates {}

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [
        {
          provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
          useFactory: () => injectErrorMessageTemplates(MultiKeyErrorTemplates),
        },
      ],
      template: `<mat-error [ngx-mat-errors]="control"></mat-error>`,
    })
    class NgxMatErrorWithMultiKeyTemplateMessages {
      control = new FormControl('');
    }

    it('should pass the key to TemplateRef messages', async () => {
      const fixture = TestBed.createComponent(
        NgxMatErrorWithMultiKeyTemplateMessages,
      );
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);
      const control = fixture.componentInstance.control;

      control.setErrors({ email: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('template email');

      control.setErrors({ required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('template required');
    });
  });

  describe('with async validator', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...defaultProviders],
      template: `
        <mat-form-field>
          <mat-label>Label</mat-label>
          <input matInput [formControl]="control" />
          <mat-error ngx-mat-errors></mat-error>
        </mat-form-field>
      `,
    })
    class NgxMatErrorWithAsyncValidator {
      control = new FormControl<string>('', {
        asyncValidators: [
          (control) => of(Validators.minLength(3)(control)).pipe(delay(0)),
        ],
      });
    }

    it('should display errors of async validators', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithAsyncValidator);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matInput = await loader.getHarness(MatInputHarness);
      await matInput.blur();
      await matInput.setValue('a');
      await new Promise((r) => setTimeout(r, 1));
      await fixture.whenStable();
      await fixture.whenRenderingDone();
      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('1 3');
      await matInput.setValue('as');
      await new Promise((r) => setTimeout(r, 1));
      await fixture.whenStable();
      expect(await matError.getText()).toBe('2 3');
    });
  });

  describe('with observable messages', () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      template: `<mat-error [ngx-mat-errors]="control"></mat-error>`,
    })
    class NgxMatErrorWithObservableMessages {
      control = createControl('12');
    }

    it('should change message when new messages enters the stream', async () => {
      const messages = new BehaviorSubject<ErrorMessages>({});
      TestBed.configureTestingModule({
        providers: [
          {
            provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
            useValue: messages,
          },
        ],
      });
      const fixture = TestBed.createComponent(
        NgxMatErrorWithObservableMessages,
      );
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('');
      messages.next({
        minlength: 'minlength1',
      });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('minlength1');
      messages.next({
        minlength: 'minlength2',
      });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('minlength2');
    });
  });

  describe('with TemplateRef messages', () => {
    @Component({
      template: `
        <ng-template ngxMatErrorDef let-error ngxMatErrorDefFor="minlength">
          <span class="template-message"
            >min {{ error.requiredLength }}, got {{ error.actualLength }}</span
          >
        </ng-template>
      `,
      imports: [NgxMatErrorDef],
    })
    class ErrorTemplates {}

    const templateProviders: Provider[] = [
      {
        provide: NGX_MAT_ERROR_DEFAULT_OPTIONS,
        useFactory: () => ({
          required: 'required',
          email: 'email',
          ...injectErrorMessageTemplates(ErrorTemplates),
        }),
      },
    ];

    @Component({
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [...defaultImports],
      providers: [...templateProviders],
      template: `<mat-error [ngx-mat-errors]="control"></mat-error>`,
    })
    class NgxMatErrorWithTemplateMessages {
      control = createControl('12');
    }

    it('should render the template with the error as context', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithTemplateMessages);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);

      const matError = await loader.getHarness(MatErrorHarness);
      expect(await matError.getText()).toBe('min 3, got 2');
      expect(
        fixture.nativeElement.querySelector('.template-message'),
      ).not.toBeNull();
    });

    it('should update the template when the error changes', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithTemplateMessages);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);

      fixture.componentInstance.control.setValue('1');
      await fixture.whenStable();
      expect(await matError.getText()).toBe('min 3, got 1');
    });

    it('should switch between template and string messages', async () => {
      const fixture = TestBed.createComponent(NgxMatErrorWithTemplateMessages);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      const matError = await loader.getHarness(MatErrorHarness);
      const control = fixture.componentInstance.control;

      control.setErrors({ required: true });
      await fixture.whenStable();
      expect(await matError.getText()).toBe('required');
      expect(
        fixture.nativeElement.querySelector('.template-message'),
      ).toBeNull();

      control.setValue('ab');
      await fixture.whenStable();
      expect(await matError.getText()).toBe('min 3, got 2');
    });
  });
});
