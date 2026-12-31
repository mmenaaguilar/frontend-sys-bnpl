import { REGISTRATION_FORMS } from '../../merchant-registration/merchant-registration.variable';

export interface ModalButtons {
  readonly accept: string;
  readonly cancel: string;
  readonly form?: string;
}

/** Botones del modal en cada paso. */
export const STEP_BUTTONS: Record<'company' | 'store' | 'keys' | 'leaving', ModalButtons> = {
  company: { accept: 'Continuar', cancel: 'Cerrar', form: REGISTRATION_FORMS.company },
  store: { accept: 'Registrar tienda', cancel: 'Volver', form: REGISTRATION_FORMS.store },
  keys: { accept: 'Ir a mi tienda', cancel: 'Ya guardé mis claves' },
  leaving: { accept: 'Sí, salir', cancel: 'Seguir registrando' },
};
