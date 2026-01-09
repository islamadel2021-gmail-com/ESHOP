import { nanoid } from 'nanoid';
export type CartType = {
  id: string;
  items: CartItem[];
  deliveryMethodId?: number;
  clientSecret?: string;
  paymentIntentId?: string;
};

export type CartItem = {
  id: number;
  name: string;
  arabicName: string;
  price: number;
  pictureUrl: string;
  type: string;
  brand: string;
  quantity: number;
};

export type Coupon = {
  id: string;
  name: string;
  amountOff?: number;
  percentOff?: number;
  promotionCode: string;
};

export class Cart implements CartType {
  id = nanoid();
  items: CartItem[] = [];
  deliveryMethodId?: number;
  clientSecret?: string;
  paymentIntentId?: string;
  coupon?: Coupon;
}
