import { Component } from '@angular/core';
import { environment } from '../../environments/environment';

/** Pasos para que el servidor de la tienda use sys-bnpl. */
@Component({
  selector: 'app-integration-guide',
  template: `
    <h2>Conecta tu tienda</h2>
    <ol>
      <li>
        Cuando el cliente elija sys-bnpl, registra el pedido desde tu servidor. El monto va en
        céntimos:
        <pre tabindex="0"><code>{{ request }}</code></pre>
      </li>
      <li>
        Envía al cliente a la dirección <code>checkoutUrl</code> de la respuesta. Al terminar vuelve
        a <code>successUrl</code> o a <code>cancelUrl</code>.
      </li>
      <li>
        Entrega el producto solo cuando te llegue el aviso <code>order.approved</code>. Volver a tu
        página no prueba el pago. Si la compra no se completa, llega <code>order.cancelled</code>.
      </li>
      <li>
        Comprueba la firma de cada aviso. La cabecera <code>x-sys-bnpl-signature</code> trae
        <code>t=segundos,v1=firma</code>, y la firma es el HMAC-SHA256 en hexadecimal de
        <code>segundos.cuerpo</code> con tu clave de firma. Rechaza los avisos antiguos.
      </li>
      <li>
        Responde con un código 2xx antes de 5 segundos. Si no, lo reintentamos: ignora los avisos
        con un <code>id</code> que ya recibiste. El aviso de prueba es de tipo <code>test</code> y
        no trae pedido.
      </li>
    </ol>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
      min-width: 0;
    }

    ol {
      display: grid;
      gap: 1rem;
      min-width: 0;
      margin: 0;
      padding-left: 1.25rem;
    }

    li {
      min-width: 0;
    }

    pre {
      margin: 0.5rem 0 0;
      padding: 1rem;
      border-radius: 6px;
      background: var(--background);
      overflow-x: auto;
    }

    li > code {
      overflow-wrap: anywhere;
    }
  `,
})
export class IntegrationGuide {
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
