// Errors can include email addresses, signed links, editor state or checkout data.
// Keep only the trusted SDK metadata and numeric positions in application bundles.
export default function errorReport(event) {
  const {
    event_id: id, timestamp, platform, environment, release, level, exception,
  } = event;
  return {
    event_id: id,
    timestamp,
    platform,
    environment,
    release,
    level,
    exception: {
      values: (exception?.values || [{}]).map(({ type, stacktrace }) => ({
        type: ['TypeError', 'ReferenceError', 'RangeError', 'SyntaxError'].includes(type)
          ? type : 'Error',
        value: 'Intro editor error',
        stacktrace: {
          frames: (stacktrace?.frames || []).map(({ filename, lineno, colno }) => ({
            filename: filename?.split(/[?#]/)[0].split('/').pop().match(/^[\w.-]+\.js$/)?.[0],
            lineno,
            colno,
          })),
        },
      })),
    },
  };
}
