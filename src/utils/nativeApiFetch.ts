import type { HttpOptions, HttpResponse } from '@capacitor/core';

// Keep one canonical, verified production API origin. Never route external URLs,
// navigation, static content, or arbitrary hosts through the authenticated bridge.
export const NATIVE_API_ORIGIN = 'https://spoteradeals.com';
type NativeHttp = (options: HttpOptions) => Promise<HttpResponse>;
const allowedHeaders = new Set(['accept','content-type','cache-control','pragma','if-match','if-none-match','idempotency-key']);
const safeResponseHeaders = new Set(['content-type','cache-control','etag','retry-after','last-modified','x-request-id']);
const diagnosticPaths = new Set(['/api/public-catalog','/api/auth/me','/api/auth/status','/api/health']);

export function nativeApiTarget(input: RequestInfo | URL, localHref: string): URL | null {
  const local = new URL(localHref);
  if (local.hostname !== 'localhost' || local.port || !['https:','capacitor:'].includes(local.protocol)) return null;
  let source: URL;
  try { source = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, local); }
  catch { return null; }
  if (source.protocol !== local.protocol || source.host !== local.host || source.username || source.password || !source.pathname.startsWith('/api/')) return null;
  // Construct from path and query only, never from an input-provided host.
  return new URL(NATIVE_API_ORIGIN + source.pathname + source.search);
}

function abortError() { return new DOMException('The operation was aborted.', 'AbortError'); }

function waitForNative<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) { void promise.catch(() => {}); return Promise.reject(abortError()); }
  return new Promise<T>((resolve,reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, {once:true});
    promise.then(resolve,reject).finally(() => signal.removeEventListener('abort',onAbort)).catch(() => {});
  });
}

// Only JSON API calls use the native HTTP transport; the native cookie jar
// retains Secure/HttpOnly session cookies without copying tokens into storage.
// Capacitor's global fetch/document.cookie patches remain disabled.
export function createNativeApiFetch(originalFetch: typeof fetch, http: NativeHttp, localHref: string, onStatus?: (path:string,status:number)=>void): typeof fetch {
  return async (input, init) => {
    const target = nativeApiTarget(input,localHref);
    if (!target) return originalFetch(input,init);
    const request = new Request(input instanceof Request ? input : target.href,init);
    if (request.signal.aborted) throw abortError();
    if (request.credentials === 'omit') throw new TypeError('Credential-free native API transport is not supported.');
    if (!['GET','POST'].includes(request.method)) throw new TypeError('Unsupported Spotera API method.');
    const headers: Record<string,string> = {};
    request.headers.forEach((value,key) => { if (allowedHeaders.has(key.toLowerCase())) headers[key] = value; });
    if(request.cache==='no-store') headers['cache-control']='no-store';
    const options: HttpOptions = {
      url:target.href, method:request.method, headers, connectTimeout:10000, readTimeout:30000,
      disableRedirects:true,responseType:'text',
    };
    if (request.method === 'POST') {
      if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new TypeError('Spotera API requires JSON.');
      const body = await request.text();
      if (request.signal.aborted) throw abortError();
      // Use a JSON value rather than serializing FormData or binary data across the bridge.
      options.data=JSON.parse(body);
    }
    const result=await waitForNative(http(options),request.signal);
    if (result.url && new URL(result.url).origin !== NATIVE_API_ORIGIN) throw new TypeError('Unexpected API response origin.');
    if (result.status >= 300 && result.status < 400 && result.status !== 304) throw new TypeError('Unexpected API redirect.');
    if (!Number.isInteger(result.status)||result.status<200||result.status>599) throw new TypeError('Invalid API status.');
    const responseHeaders = new Headers();
    for (const [key,value] of Object.entries(result.headers || {})) {
      // Do not expose Set-Cookie, authentication headers, or native transport internals to callers.
      if(safeResponseHeaders.has(key.toLowerCase())) responseHeaders.set(key,String(value));
    }
    if(diagnosticPaths.has(target.pathname)) onStatus?.(target.pathname,result.status);
    const noBody=[204,205,304].includes(result.status);
    const body=noBody?null:typeof result.data==='string'?result.data:JSON.stringify(result.data??null);
    return new Response(body,{status:result.status,headers:responseHeaders});
  };
}
