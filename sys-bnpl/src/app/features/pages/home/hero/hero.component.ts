import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '@core/services/session.service';
import { InstallmentSimulatorComponent } from './installment-simulator/installment-simulator.component';

/** Portada: invita al cliente a comprar en cuotas y a simular su compra. */
@Component({
  selector: 'app-hero',
  imports: [InstallmentSimulatorComponent, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  protected readonly session = inject(SessionService);
}
