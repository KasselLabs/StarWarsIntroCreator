import errorReport from './errorReport';

describe('error reporting', () => {
  it('keeps release and stack locations while discarding customer and URL data', () => {
    const secret = 'customer@example.test';
    const event = {
      release: 'v2',
      message: secret,
      user: { email: secret },
      extra: { payment: secret },
      contexts: { state: secret },
      request: { url: secret },
      breadcrumbs: [{ data: secret }],
      exception: {
        values: [{
          type: 'TypeError',
          value: secret,
          stacktrace: {
            frames: [{ filename: `https://example.test/editor.js?ref=${secret}`, lineno: 42, vars: { secret } }],
          },
        }],
      },
    };
    const report = errorReport(event);
    expect(report.release).toBe('v2');
    expect(report.exception.values[0].stacktrace.frames[0].lineno).toBe(42);
    expect(JSON.stringify(report)).not.toContain(secret);
  });
});
