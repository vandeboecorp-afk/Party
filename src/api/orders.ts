/** Orders & payments API — backend-mediated (auth required for orders). */
import { api } from './client';

export interface OrderLineItem {
  product_id: number;
  variation_id?: number;
  quantity: number;
}

export interface Address {
  first_name?: string;
  last_name?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  email?: string;
  phone?: string;
}

export interface Order {
  id: number;
  status: string;
  currency: string;
  total: string;
  date_created: string;
}

export async function createOrder(payload: {
  lineItems: OrderLineItem[];
  billing?: Address;
  shipping?: Address;
  paymentMethod?: string;
  paymentMethodTitle?: string;
  transactionId?: string;
}): Promise<Order> {
  const { data } = await api.post<{ data: Order }>('/orders', payload);
  return data.data;
}

export async function getMyOrders(): Promise<Order[]> {
  const { data } = await api.get<{ data: Order[] }>('/orders');
  return data.data;
}

export async function getOrder(id: number): Promise<Order> {
  const { data } = await api.get<{ data: Order }>(`/orders/${id}`);
  return data.data;
}

// ─── Payments ───────────────────────────────────────────────────────────────

export async function createPaymentIntent(payload: {
  amount: number; // in dollars
  orderId?: number | string;
  email?: string;
}): Promise<{ clientSecret: string; paymentIntentId: string }> {
  const { data } = await api.post<{ data: { clientSecret: string; paymentIntentId: string } }>(
    '/payment/intent',
    payload,
  );
  return data.data;
}

// ─── Service bookings ─────────────────────────────────────────────────────────

export async function submitBookingInquiry(payload: {
  name: string;
  email: string;
  phone?: string;
  eventDate?: string;
  service?: string;
  message: string;
}): Promise<void> {
  await api.post('/email/booking-inquiry', payload);
}
