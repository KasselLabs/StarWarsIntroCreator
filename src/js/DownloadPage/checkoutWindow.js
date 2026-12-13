import { paymentPageUrl } from '../config';

export function checkoutOrigin() {
  try {
    const page = new URL(paymentPageUrl);
    const local = process.env.NODE_ENV !== 'production' && page.protocol === 'http:';
    if (page.protocol === 'https:' || local) {
      return page.origin;
    }
  } catch (error) {
    return null;
  }
  return null;
}

export function sendCheckoutUpdate(frame, action, payload) {
  const target = checkoutOrigin();
  if (target && frame && frame.contentWindow) {
    frame.contentWindow.postMessage({ action, payload }, target);
  }
}
