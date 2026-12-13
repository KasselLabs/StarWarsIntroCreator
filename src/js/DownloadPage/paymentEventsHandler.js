import { checkoutOrigin } from './checkoutWindow';
import { trackPurchase } from '../api/tracking';

const callbacks = {
  success: null,
};

const paymentEventsHandler = (event) => {
  const origin = checkoutOrigin();
  if (!origin || event.origin !== origin) return;
  const frame = document.getElementById('stripeDonateIframe');
  if (!(frame instanceof HTMLIFrameElement) || !event.source) return;
  if (event.source !== frame.contentWindow) return;

  const { data } = event;
  if (!data || data.type !== 'payment' || data.action !== 'success') return;
  const { payload } = data;
  if (!payload || typeof payload.email !== 'string') return;
  if (!Number.isFinite(payload.finalAmount) || payload.finalAmount < 0) return;
  if (typeof payload.currency !== 'string' || !/^[a-z]{3}$/i.test(payload.currency)) return;

  if (callbacks.success) callbacks.success(payload);
  trackPurchase(payload.finalAmount, payload.currency);
};

export const registerPaymentEventsHandler = (paymentSuccessCallback) => {
  callbacks.success = paymentSuccessCallback;
  window.addEventListener('message', paymentEventsHandler);
};

export const unregisterPaymentEventsHandler = () => {
  callbacks.success = null;
  window.removeEventListener('message', paymentEventsHandler);
};
