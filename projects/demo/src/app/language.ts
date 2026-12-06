import { FormControl } from '@angular/forms';

export type Language = 'en' | 'hu';

/**
 * A deliberately simple, global localization state for the demo.
 */
export const LANGUAGE = new FormControl<Language>('en', { nonNullable: true });

export const TRANSLATIONS: Record<Language, { required: string }> = {
  en: {
    required: 'This field is required',
  },
  hu: {
    required: 'A mező kitöltése kötelező',
  },
};
