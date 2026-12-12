import * as Sentry from '@sentry/browser';
import errorReport from '../js/api/errorReport';
import './rendererPage';

jest.mock('../styles/main.styl', () => ({}));
jest.mock('@sentry/browser', () => ({ init: jest.fn() }));
jest.mock('../js/ViewController', () => ({}));
jest.mock('../js/api/actions', () => ({}));
jest.mock('../js/AudioController', () => ({}));

it('registers preview controls and uses the editor privacy filter', () => {
  expect(typeof window.previewIntro).toBe('function');
  expect(typeof window.turnOnAudio).toBe('function');
  expect(Sentry.init).toHaveBeenCalledTimes(1);
  const [options] = Sentry.init.mock.calls[0];
  expect(options.beforeSend).toBe(errorReport);
  expect(options.sendDefaultPii).toBe(false);
  expect(options.maxBreadcrumbs).toBe(0);
  expect(options.autoSessionTracking).toBe(false);
  expect(options.enabled).toBe(false);
});
