/* eslint-env jest */
import { registerPaymentEventsHandler, unregisterPaymentEventsHandler } from './paymentEventsHandler';
import { trackPurchase } from '../api/tracking';
import { sendCheckoutUpdate } from './checkoutWindow';

jest.mock('../api/tracking', () => ({ trackPurchase: jest.fn() }));
jest.mock('../config', () => ({ paymentPageUrl: 'https://payment.kassellabs.io/' }));

const origin = 'https://payment.kassellabs.io';
const payload = { finalAmount: 10, currency: 'USD', email: 'buyer@example.invalid' };
const success = { type: 'payment', action: 'success', payload };
const onSuccess = jest.fn();
let frame;

function receive(data, source = frame.contentWindow, sender = origin) {
  window.dispatchEvent(new MessageEvent('message', { data, source, origin: sender }));
}

beforeEach(() => {
  frame = document.createElement('iframe');
  frame.id = 'stripeDonateIframe';
  frame.src = origin;
  document.body.appendChild(frame);
  registerPaymentEventsHandler(onSuccess);
});

afterEach(() => {
  unregisterPaymentEventsHandler();
  frame.remove();
  jest.clearAllMocks();
});

test('only the current checkout can report a completed purchase', () => {
  receive(success, window);
  receive(success, null);
  receive(success, frame.contentWindow, 'https://example.invalid');
  expect(onSuccess).not.toHaveBeenCalled();
  expect(trackPurchase).not.toHaveBeenCalled();
  receive(success);
  expect(onSuccess).toHaveBeenCalledTimes(1);
  expect(onSuccess).toHaveBeenCalledWith(payload);
  expect(trackPurchase).toHaveBeenCalledWith(10, 'USD');
});

test('ignores malformed payments and events after checkout closes', () => {
  receive({ ...success, payload: { ...payload, finalAmount: NaN } });
  receive({ ...success, payload: { ...payload, currency: '??' } });
  receive({ ...success, payload: null });
  receive(null);
  const old = frame.contentWindow;
  frame.remove();
  receive(success, old);
  expect(onSuccess).not.toHaveBeenCalled();
  expect(trackPurchase).not.toHaveBeenCalled();
});

test('the price and custom image are sent only to the configured origin', () => {
  const send = jest.spyOn(frame.contentWindow, 'postMessage').mockImplementation(() => {});
  const code = JSON.stringify({ code: 'intro', image: 'https://cdn.example.invalid/a.png' });
  sendCheckoutUpdate(frame, 'setAmount', 10);
  sendCheckoutUpdate(frame, 'setCode', code);
  expect(send).toHaveBeenCalledWith({ action: 'setAmount', payload: 10 }, origin);
  expect(send).toHaveBeenCalledWith({ action: 'setCode', payload: code }, origin);
  expect(send).toHaveBeenCalledTimes(2);
  send.mockRestore();
});
