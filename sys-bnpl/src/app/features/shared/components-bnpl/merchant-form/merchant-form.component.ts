import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import type { MerchantSettings } from '@core/models/merchant.model';
import { isSame } from '@core/utils/is-same';
import { IconButtonGenericComponent } from '@shared/components-generic/icon-button-generic/icon-button-generic.component';
import { InputGenericComponent } from '@shared/components-generic/input-generic/input-generic.component';
import {
  createMerchantForm,
  MAX_ORIGINS,
  originControl,
  toMerchantSettings,
} from './merchant-form.form';

/** Nombre y direcciones de una tienda. */
@Component({
  selector: 'app-merchant-form',
  imports: [InputGenericComponent, ReactiveFormsModule, IconButtonGenericComponent],
  templateUrl: './merchant-form.component.html',
  styleUrl: './merchant-form.component.css',
})
export class MerchantFormComponent {
  readonly settings = input.required<MerchantSettings>();
  readonly action = input.required<string>();
  readonly isSending = input(false);
  readonly send = output<MerchantSettings>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly maxOrigins = MAX_ORIGINS;
  protected readonly form = createMerchantForm();
  protected readonly origins = this.form.controls.origins;
  private readonly written = toSignal(this.form.valueChanges);
  /** Solo cambia si cambian sus datos, para no borrar lo que se está escribiendo. */
  private readonly saved = computed(
    () => {
      const { name, returnOrigins, webhookUrl } = this.settings();
      return { name, returnOrigins, webhookUrl };
    },
    { equal: isSame },
  );
  protected readonly isChanged = computed(() => {
    this.written();
    return !isSame(toMerchantSettings(this.form), this.saved());
  });

  constructor() {
    effect(() => {
      const { name, returnOrigins, webhookUrl } = this.saved();
      untracked(() => {
        this.origins.clear();
        for (const origin of returnOrigins.length ? returnOrigins : ['']) {
          this.origins.push(originControl(origin));
        }
        this.form.reset({ name, webhookUrl, origins: this.origins.getRawValue() });
      });
    });
  }

  protected addOrigin(): void {
    this.origins.push(originControl());
    this.focus(`#origin-${this.origins.length - 1}`);
  }

  protected removeOrigin(index: number): void {
    this.origins.removeAt(index);
    this.focus('.add');
  }

  protected submit(): void {
    if (this.isSending()) return;
    for (let index = this.origins.length - 1; index >= 0; index--) {
      if (this.origins.length > 1 && !this.origins.at(index).value.trim()) {
        this.origins.removeAt(index);
      }
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return this.focus('input.ng-invalid');
    }
    this.send.emit(toMerchantSettings(this.form));
  }

  private focus(selector: string): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}
