import { gunzipSync } from 'fflate';

export async function loadModelBytes(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`模型下载失败 (${response.status})`);
  if (!response.body || typeof DecompressionStream === 'undefined') {
    return gunzipSync(new Uint8Array(await response.arrayBuffer()));
  }
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
