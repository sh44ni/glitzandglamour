// Loaded only by the explicit local runner; deny outbound requests and sockets.
const fs = require('node:fs');
require('node:dns').setDefaultResultOrder('ipv4first');
const local = h => ['localhost', '127.0.0.1', '::1', '[::1]'].includes(String(h).split('%')[0]);
const fonts = h => ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(h);
function deny(host) {
  if (process.env.CRM_NETWORK_LOG) { fs.mkdirSync(require('node:path').dirname(process.env.CRM_NETWORK_LOG), { recursive: true }); fs.appendFileSync(process.env.CRM_NETWORK_LOG, JSON.stringify({ host, blocked: true }) + '\n'); }
  throw new Error('Local CRM verification blocked an external connection');
}
const fetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const u = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (!local(u.hostname) && !((init?.method || 'GET') === 'GET' && fonts(u.hostname))) return Promise.reject(new Error('Local CRM verification blocked an external request'));
  return fetch(input, init);
};
for (const protocol of ['node:http', 'node:https']) {
  const mod = require(protocol), request = mod.request;
  mod.request = function (input, options, ...rest) {
    const u = typeof input === 'string' || input instanceof URL ? new URL(input) : input;
    const host = u.hostname || u.host || 'localhost';
    if (!local(host) && !fonts(host)) deny(host);
    return request.call(this, input, options, ...rest);
  };
}
// PostgreSQL and other native clients bypass fetch. Only fixture loopback sockets are allowed.
const net = require('node:net'), connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = args[0], options = Array.isArray(first) ? first[0] : first;
  const host = typeof options === 'object' ? options.host : (typeof args[1] === 'string' ? args[1] : 'localhost');
  if (host && !local(host) && !fonts(host)) deny(host);
  return connect.apply(this, args);
};
