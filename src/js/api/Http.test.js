import 'babel-polyfill';
import axios from 'axios';
import * as Sentry from '@sentry/browser';
import Http from './Http';

jest.mock('axios');
jest.mock('@sentry/browser');

describe('intro API retries', () => {
  it('keeps retries on the configured service and excludes request details from diagnostics', async () => {
    const request = jest.fn();
    const use = jest.fn();
    const client = { request, interceptors: { response: { use } } };
    axios.create.mockReturnValue(client);
    const api = Http('https://api.example.test');
    const onError = use.mock.calls[0][1];
    const details = 'customer@example.test';
    const config = { url: '/status', params: { details }, method: 'get' };
    const failure = { config, response: { status: 503, data: details } };
    request.mockImplementation((next) => onError({ ...failure, config: next }));

    await expect(onError(failure)).rejects.toMatchObject({ response: { status: 503 } });
    expect(api).toBe(client);
    expect(request).toHaveBeenCalledTimes(3);
    expect(axios.create).toHaveBeenCalledTimes(1);
    expect(Sentry.captureException).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(Sentry.captureException.mock.calls)).not.toContain(details);
  });
});
