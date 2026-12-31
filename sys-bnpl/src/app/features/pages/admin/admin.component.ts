import { Component, inject, resource } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { AdminMerchantsComponent } from './admin-merchants/admin-merchants.component';
import { AdminService } from './admin.service';

/** Resumen del negocio y todas las tiendas. */
@Component({
  selector: 'app-admin',
  imports: [AdminMerchantsComponent, MoneyPipe, StateGenericComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  private readonly service = inject(AdminService);
  protected readonly portfolio = resource({ loader: () => this.service.getPortfolio() });
}
