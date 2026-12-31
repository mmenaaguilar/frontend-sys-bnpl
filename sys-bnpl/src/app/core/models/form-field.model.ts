/** Un campo de `app-form-generic`. Todos son obligatorios. */
export interface FormField {
  readonly id: string;
  readonly label: string;
  readonly value?: string;
  /** Por defecto, `text`. */
  readonly type?: 'text' | 'email' | 'password' | 'tel' | 'url';
  readonly autocomplete?: string;
  readonly inputmode?: 'numeric';
  readonly pattern?: string;
  /** Explica el `pattern` cuando no se cumple. */
  readonly title?: string;
  readonly placeholder?: string;
  readonly minlength?: number;
  readonly maxlength?: number;
  /** Con líneas, el campo es de varias. */
  readonly rows?: number;
  readonly help?: string;
  readonly isReadonly?: boolean;
  /** Números grandes y separados, para un código. */
  readonly isCode?: boolean;
}

/** Lo que se escribió en cada campo, según su `id`. */
export type FormValues = Readonly<Record<string, string>>;
