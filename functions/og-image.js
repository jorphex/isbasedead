const RPC_URLS = [
  'https://mainnet.base.org',
  'https://base.drpc.org',
  'https://base-rpc.publicnode.com'
];

async function fetchLatestBlock() {
  for (const url of RPC_URLS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'eth_getBlockByNumber',
          params: ['latest', false]
        })
      });
      const data = await res.json();
      if (data.result && data.result.timestamp) {
        return parseInt(data.result.timestamp, 16);
      }
    } catch (e) {
      // try next RPC
    }
  }
  return null;
}

export async function onRequestGet(context) {
  const ts = await fetchLatestBlock();
  // If all RPCs fail, be conservative and report down.
  const state = ts === null ? 'down' : 'up';
  const path = state === 'down' ? '/og-image-down.png' : '/og-image-up.png';

  const url = new URL(path, context.request.url);
  const asset = await fetch(url);
  const headers = new Headers(asset.headers);
  headers.set('Cache-Control', 'public, max-age=60, s-maxage=60');

  return new Response(asset.body, {
    status: asset.status,
    statusText: asset.statusText,
    headers
  });
}