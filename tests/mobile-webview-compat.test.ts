import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const startup = readFileSync(new URL('../public/storage-bootstrap.js', import.meta.url), 'utf8');
const worker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

function webview(legacy: boolean) {
  const vm = createContext({ window: { setTimeout() {}, addEventListener() {} } });
  runInContext(`
    class Element {
      matches(selector) {
        if (selector === ':focus') return this.focused === true;
        if (selector === ':focus-visible' && ${!legacy}) return this.focused === true;
        if (selector === '.example') return true;
        throw new SyntaxError('Unsupported selector');
      }
    }
    globalThis.Element = Element;
    globalThis.document = {documentElement: new Element()};
    globalThis.originalMatches = Element.prototype.matches;
    globalThis.originalHasOwn = Object.hasOwn;
    ${legacy ? 'delete Object.hasOwn;' : ''}
  `, vm);
  runInContext(startup, vm);
  return vm;
}

test('legacy Android: Object.hasOwn supports own/inherited and symbol keys and rejects null', () => {
  const vm = webview(true);
  assert.equal(runInContext("Object.hasOwn({a:1}, 'a')", vm), true);
  assert.equal(runInContext("Object.hasOwn(Object.create({a:1}), 'a')", vm), false);
  assert.equal(runInContext("const key = Symbol(); Object.hasOwn({[key]:1},key)", vm), true);
  assert.equal(runInContext("Object.keys(Object).includes('hasOwn')", vm), false);
  assert.throws(() => runInContext("Object.hasOwn(null,'a')", vm), {name:'TypeError'});
});

test('legacy Android: unsupported focus-visible uses focus but unrelated selectors stay native', () => {
  const vm = webview(true);
  assert.equal(runInContext("document.documentElement.matches(':focus-visible')",vm),false);
  assert.equal(runInContext("document.documentElement.focused=true;document.documentElement.matches(':focus-visible')",vm),true);
  assert.equal(runInContext("document.documentElement.matches('.example')",vm),true);
  assert.throws(() => runInContext("document.documentElement.matches('[')",vm),{name:'SyntaxError'});
});

test('modern WebView keeps original native methods', () => {
  const vm = webview(false);
  assert.equal(runInContext("Element.prototype.matches === originalMatches && Object.hasOwn === originalHasOwn",vm),true);
});

function offlineWorker(cached?: Response, cacheFails = false) {
  const handlers: Record<string, (event: any) => void> = {};
  const vm = createContext({
    URL, Response, fetch: async () => { throw new Error('offline'); },
    self: {location: {origin:'https://localhost'}, addEventListener(name: string, fn: (event: any) => void) { handlers[name] = fn; }},
    caches: {open: async () => { if(cacheFails) throw new Error('cache disabled'); return {match:async()=>cached}; }}
  });
  runInContext(worker,vm);
  return (path: string) => {
    let response: Promise<Response>|undefined;
    handlers.fetch({request: {url:'https://localhost'+path,method:'GET',mode:'cors',headers:new Headers()},respondWith(p: Promise<Response>){response=p;}});
    return response;
  };
}

test('service worker: offline requests always get a Response instead of a rejected promise', async () => {
  for (const path of ['/image.png?v=2','/places/example.webp','/image.png']) {
    assert.equal((await offlineWorker()(path))?.status,503);
    assert.equal((await offlineWorker(undefined,true)(path))?.status,503);
  }
  assert.equal(offlineWorker()('/api/public-catalog'),undefined);
});

test('service worker: cached images remain available but cache-busted requests stay fresh', async () => {
  const cached = new Response('cached');
  assert.equal(await offlineWorker(cached)('/places/example.webp'),cached);
  assert.equal(await offlineWorker(cached)('/image.png'),cached);
  assert.equal((await offlineWorker(cached)('/image.png?v=2'))?.status,503);
});
