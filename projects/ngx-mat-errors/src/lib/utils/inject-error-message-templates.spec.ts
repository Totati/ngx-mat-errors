import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  InjectionToken,
  type OnDestroy,
  Pipe,
  type PipeTransform,
  runInInjectionContext,
  TemplateRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxMatErrorDef } from '../ngx-mat-error-def.directive';
import { injectErrorMessageTemplates } from './inject-error-message-templates';

let destroyCount = 0;

@Component({
  template: `
    <ng-template ngxMatErrorDef ngxMatErrorDefFor="required">required</ng-template>
    <ng-template ngxMatErrorDef let-error ngxMatErrorDefFor="minlength">
      {{ error.requiredLength }}
    </ng-template>
  `,
  imports: [NgxMatErrorDef],
})
class TemplatesComponent implements OnDestroy {
  ngOnDestroy() {
    destroyCount++;
  }
}

const MESSAGES = new InjectionToken<Record<string, TemplateRef<any>>>(
  'MESSAGES',
);

@Component({
  template: ``,
  providers: [
    {
      provide: MESSAGES,
      useFactory: () => injectErrorMessageTemplates(TemplatesComponent),
    },
  ],
})
class HostComponent {
  readonly messages = inject(MESSAGES);
}

const LABEL = new InjectionToken<string>('LABEL');

@Pipe({ name: 'label' })
class LabelPipe implements PipeTransform {
  private readonly label = inject(LABEL);
  transform(key: string) {
    return `${this.label} ${key}`;
  }
}

@Component({
  template: `
    <ng-template ngxMatErrorDef ngxMatErrorDefFor="required">{{
      'required' | label
    }}</ng-template>
  `,
  imports: [NgxMatErrorDef, LabelPipe],
})
class LabelTemplatesComponent {}

@Component({
  template: `<ng-template [ngTemplateOutlet]="messages['required']" />`,
  imports: [NgTemplateOutlet],
  providers: [
    { provide: LABEL, useValue: 'local' },
    {
      provide: MESSAGES,
      useFactory: () =>
        injectErrorMessageTemplates(LabelTemplatesComponent),
    },
  ],
})
class LabelHostComponent {
  readonly messages = inject(MESSAGES);
}

@Component({
  template: ``,
})
class EmptyTemplatesComponent {}

@Component({
  selector: 'lib-child-templates',
  template: `<ng-template ngxMatErrorDef ngxMatErrorDefFor="email">email</ng-template>`,
  imports: [NgxMatErrorDef],
})
class ChildTemplatesComponent {}

@Component({
  template: `
    <ng-template ngxMatErrorDef ngxMatErrorDefFor="required">required</ng-template>
    <lib-child-templates />
  `,
  imports: [NgxMatErrorDef, ChildTemplatesComponent],
})
class ParentTemplatesComponent {}

@Component({
  template: `
    <ng-template
      ngxMatErrorDef
      [ngxMatErrorDefFor]="['required', 'requiredTrue']"
      >required</ng-template
    >
  `,
  imports: [NgxMatErrorDef],
})
class MultiKeyTemplatesComponent {}

describe('injectErrorMessageTemplates', () => {
  let injector: EnvironmentInjector;

  beforeEach(() => {
    destroyCount = 0;
    TestBed.configureTestingModule({
      providers: [{ provide: LABEL, useValue: 'root' }],
    });
    injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
  });

  afterEach(() => {
    if (!injector.destroyed) {
      injector.destroy();
    }
  });

  it('should throw when called outside of an injection context', () => {
    expect(() => injectErrorMessageTemplates(TemplatesComponent)).toThrow();
  });

  it('should map every NgxMatErrorDef to its error key', () => {
    const messages = runInInjectionContext(injector, () =>
      injectErrorMessageTemplates(TemplatesComponent),
    );

    expect(Object.keys(messages)).toEqual(['required', 'minlength']);
    expect(messages['required']).toBeInstanceOf(TemplateRef);
    expect(messages['minlength']).toBeInstanceOf(TemplateRef);
    expect(messages['required']).not.toBe(messages['minlength']);
  });

  it('should map a NgxMatErrorDef with multiple keys to each of its keys', () => {
    const messages = runInInjectionContext(injector, () =>
      injectErrorMessageTemplates(MultiKeyTemplatesComponent),
    );

    expect(Object.keys(messages)).toEqual(['required', 'requiredTrue']);
    expect(messages['required']).toBeInstanceOf(TemplateRef);
    expect(messages['required']).toBe(messages['requiredTrue']);
  });

  it('should return an empty object when the component has no templates', () => {
    const messages = runInInjectionContext(injector, () =>
      injectErrorMessageTemplates(EmptyTemplatesComponent),
    );

    expect(messages).toEqual({});
  });

  it('should collect templates from child components too', () => {
    const messages = runInInjectionContext(injector, () =>
      injectErrorMessageTemplates(ParentTemplatesComponent),
    );

    expect(Object.keys(messages)).toEqual(['required', 'email']);
    expect(messages['email']).toBeInstanceOf(TemplateRef);
  });

  it('should create a separate component per call', () => {
    const [first, second] = runInInjectionContext(injector, () => [
      injectErrorMessageTemplates(TemplatesComponent),
      injectErrorMessageTemplates(TemplatesComponent),
    ]);

    expect(first['required']).not.toBe(second['required']);
  });

  it('should destroy the created component when the injector is destroyed', () => {
    runInInjectionContext(injector, () =>
      injectErrorMessageTemplates(TemplatesComponent),
    );
    expect(destroyCount).toBe(0);

    injector.destroy();
    expect(destroyCount).toBe(1);
  });

  it('should destroy the created component when the providing component is destroyed', () => {
    const fixture = TestBed.createComponent(HostComponent);
    expect(fixture.componentInstance.messages['required']).toBeInstanceOf(
      TemplateRef,
    );
    expect(destroyCount).toBe(0);

    fixture.destroy();
    expect(destroyCount).toBe(1);
  });

  it('should resolve template dependencies from the providing component', async () => {
    const fixture = TestBed.createComponent(LabelHostComponent);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent.trim()).toBe('local required');
  });

  it('should resolve template dependencies from the environment injector', async () => {
    const labelInjector = createEnvironmentInjector(
      [{ provide: LABEL, useValue: 'environment' }],
      injector,
    );
    const messages = runInInjectionContext(labelInjector, () =>
      injectErrorMessageTemplates(LabelTemplatesComponent),
    );
    const view = messages['required'].createEmbeddedView({});
    view.detectChanges();

    expect(view.rootNodes.map((node) => node.textContent).join('').trim()).toBe(
      'environment required',
    );
    view.destroy();
    labelInjector.destroy();
  });
});
