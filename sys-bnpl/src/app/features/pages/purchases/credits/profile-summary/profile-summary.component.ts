import { Component, computed, input } from '@angular/core';
import type { Credit, CreditProfile, ScoreMovement } from '@core/models/credit.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { VISIBLE_MOVEMENTS } from './profile-summary.variable';

const amountOf = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

function describe({ type, installment }: ScoreMovement, purchase: string): string {
  switch (type) {
    case 'completed':
      return `Terminaste de pagar: ${purchase}`;
    case 'late':
      return `Te atrasaste en la cuota ${installment}: ${purchase}`;
    case 'returned':
      return `Devolviste la compra: ${purchase}`;
    case 'loss':
      return `Dejaste sin pagar: ${purchase}`;
  }
}

/** Puntos del cliente, su cupo y qué le falta para subir. */
@Component({
  selector: 'app-profile-summary',
  imports: [NoticeGenericComponent, MoneyPipe, PeruDatePipe],
  templateUrl: './profile-summary.component.html',
  styleUrl: './profile-summary.component.css',
})
export class ProfileSummaryComponent {
  readonly profile = input.required<CreditProfile>();
  /** Compras del cliente, para nombrarlas en los movimientos. */
  readonly credits = input<readonly Credit[]>([]);

  protected readonly restriction = computed(() => {
    const { restriction, maxActivePurchases } = this.profile();
    if (restriction === 'blocked') return 'Ponte al día con tus cuotas para volver a comprar.';
    if (restriction !== 'too-many-active-purchases') return undefined;
    return maxActivePurchases === 1
      ? 'Termina de pagar tu compra actual para hacer otra.'
      : 'Termina de pagar una de tus compras para hacer otra.';
  });

  protected readonly missingForPurchases = computed(() => {
    const next = this.profile().nextPurchaseLevel;
    return next && amountOf(next.missingPoints, 'punto', 'puntos');
  });

  protected readonly missingForLimit = computed(() => {
    const next = this.profile().nextLimitLevel;
    if (!next) return undefined;
    return [
      next.missingPoints > 0 && amountOf(next.missingPoints, 'punto', 'puntos'),
      next.missingDays > 0 && amountOf(next.missingDays, 'día de espera', 'días de espera'),
    ]
      .filter(Boolean)
      .join(' y ');
  });

  protected readonly movements = computed(() => {
    const names = new Map(this.credits().map(({ id, description }) => [id, description]));
    return this.profile()
      .movements.slice(0, VISIBLE_MOVEMENTS)
      .map((movement) => ({
        key: `${movement.type}:${movement.purchaseId}:${movement.installment}`,
        text: describe(movement, names.get(movement.purchaseId) ?? 'una compra'),
        points:
          movement.points > 0 ? `+${movement.points}` : `${movement.points}`.replace('-', '−'),
        date: movement.date,
        isLoss: movement.points < 0,
      }));
  });
}
