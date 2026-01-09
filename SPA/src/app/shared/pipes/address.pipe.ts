import { Pipe, PipeTransform } from '@angular/core';
import { ConfirmationToken } from '@stripe/stripe-js';
import { ShippingAddress } from '../models/order';

@Pipe({
  name: 'address',
})
export class AddressPipe implements PipeTransform {
  transform(
    value?: ConfirmationToken['shipping'] | ShippingAddress,
    ...args: unknown[]
  ): string {
    if (value && 'address' in value && value.name) {
      const { line1, line2, city, country, postal_code } = value.address!;
      return `${value.name}, ${line1}${line2 ? ', ' + line2 : ''}, 
         ${city}, ${postal_code}, ${country}`;
    } else if (value && 'line1' in value && value.name) {
      const { line1, line2, city, country } = value as ShippingAddress;
      return `${value.name}, ${line1}${line2 ? ', ' + line2 : ''}, 
         ${city}, ${country}`;
    } else {
      return 'Unknown address';
    }
  }
}
