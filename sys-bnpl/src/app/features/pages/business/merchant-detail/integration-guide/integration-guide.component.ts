import { Component } from '@angular/core';
import { environment } from '@environments/environment';

/** Pasos para que el servidor de la tienda use sys-bnpl. */
@Component({
  selector: 'app-integration-guide',
  templateUrl: './integration-guide.component.html',
  styleUrl: './integration-guide.component.css',
})
export class IntegrationGuideComponent {
  protected readonly request = `POST ${new URL(`${environment.apiUrl}/orders`, location.origin)}
x-merchant-key: TU_CLAVE_SECRETA
content-type: application/json

{
  "merchantOrderId": "A-1",
  "amountCents": 15900,
  "description": "Zapatillas",
  "successUrl": "https://mitienda.pe/pedidos/A-1",
  "cancelUrl": "https://mitienda.pe/carrito"
}`;
}
