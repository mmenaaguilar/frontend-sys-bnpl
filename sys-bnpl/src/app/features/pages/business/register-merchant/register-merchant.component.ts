import { Component } from '@angular/core';
import { MerchantRegistrationComponent } from '../merchant-registration/merchant-registration.component';

/** Registro de la primera tienda. Con ella, un cliente pasa a ser dueño. */
@Component({
  selector: 'app-register-merchant',
  imports: [MerchantRegistrationComponent],
  templateUrl: './register-merchant.component.html',
  styleUrl: './register-merchant.component.css',
})
export class RegisterMerchantComponent {}
