import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

export default {
  outputFileTracingRoot: root,
  turbopack: {root},
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        {key: 'X-Content-Type-Options', value: 'nosniff'},
        {key: 'Referrer-Policy', value: 'no-referrer'}
      ]
    }];
  }
};
