      /* Safe storage polyfill for restricted or sandboxed iframe environments */
      (function() {
        // Older Android System WebViews do not implement these APIs yet.
        // Install only missing features, before the deferred React bundle executes.
        if (typeof Object.hasOwn !== 'function') {
          Object.defineProperty(Object, 'hasOwn', {
            configurable: true,
            writable: true,
            value: function(object, key) {
              return Object.prototype.hasOwnProperty.call(object, key);
            }
          });
        }

        // Older WebViews also lack AbortSignal.timeout, used by support and AI requests.
        if (typeof AbortSignal !== 'undefined' && typeof AbortController !== 'undefined' && typeof AbortSignal.timeout !== 'function') {
          Object.defineProperty(AbortSignal, 'timeout', {
            configurable: true, writable: true,
            value: function(milliseconds) {
              if (typeof milliseconds !== 'number' || !isFinite(milliseconds) || milliseconds < 0) throw new TypeError('Invalid timeout');
              var controller = new AbortController();
              window.setTimeout(function(){ controller.abort(); }, Math.min(milliseconds, 2147483647));
              return controller.signal;
            }
          });
        }

        // Motion's focus gesture probes :focus-visible through Element.matches.
        // Older WebViews throw a SyntaxError for that selector. Preserve native
        // behavior on newer devices and for all other selectors.
        if (typeof Element !== 'undefined' && Element.prototype.matches) {
          var nativeMatches = Element.prototype.matches;
          try {
            nativeMatches.call(document.documentElement, ':focus-visible');
          } catch (error) {
            if (error && error.name === 'SyntaxError') {
              Element.prototype.matches = function(selector) {
                if (typeof selector === 'string' && selector.trim() === ':focus-visible') {
                  // Conservatively display focus feedback instead of suppressing it.
                  return nativeMatches.call(this, ':focus');
                }
                return nativeMatches.call(this, selector);
              };
            }
          }
        }

        function createStorageStore() {
          var store = {};
          return {
            getItem: function(k) {
              return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
            },
            setItem: function(k, v) {
              store[k] = String(v);
            },
            removeItem: function(k) {
              delete store[k];
            },
            clear: function() {
              store = {};
            },
            key: function(i) {
              return Object.keys(store)[i] || null;
            },
            get length() {
              return Object.keys(store).length;
            }
          };
        }

        function safePolyfill(name) {
          try {
            var s = window[name];
            if (s) {
              var t = '__spotera_' + name + '_probe__';
              s.setItem(t, '1');
              s.removeItem(t);
              return; // native storage is fully functional
            }
          } catch (_) {}

          var mem = createStorageStore();
          try {
            Object.defineProperty(window, name, {
              get: function() { return mem; },
              set: function() {},
              configurable: true,
              enumerable: true
            });
          } catch (_) {
            try {
              if (typeof Window !== 'undefined' && Window.prototype) {
                Object.defineProperty(Window.prototype, name, {
                  get: function() { return mem; },
                  set: function() {},
                  configurable: true,
                  enumerable: true
                });
              }
            } catch (_) {}
          }
        }

        safePolyfill('localStorage');
        safePolyfill('sessionStorage');

        // This runs independently of the app module, including a stalled or missing bundle.
        window.setTimeout(function() {
          var root = document.getElementById('root');
          if (!root || root.dataset.startupIntroHandled || document.getElementById('spotera-startup-retry')) return;
          var copy = {en:['SpoteraDeals is taking longer than expected to open.','Try again'],ar:['يستغرق فتح سبوتيرا ديلز وقتاً أطول من المتوقع.','حاول مرة أخرى'],fr:['SpoteraDeals met plus de temps que prévu à s’ouvrir.','Réessayer'],ru:['SpoteraDeals открывается дольше обычного.','Попробовать снова'],ur:['اسپاٹیرا ڈیلز کھلنے میں معمول سے زیادہ وقت لے رہا ہے۔','دوبارہ کوشش کریں'],af:['SpoteraDeals neem langer as verwag om oop te maak.','Probeer weer'],zh:['SpoteraDeals打开时间超出预期。','重试']};
          var words = copy[document.documentElement.lang] || copy.en;
          var panel = document.createElement('div');
          panel.id = 'spotera-startup-retry';
          panel.setAttribute('role','alert');
          panel.style.cssText = 'position:fixed;inset:0;z-index:1001;display:grid;place-content:center;gap:16px;padding:24px;background:#f5f9ff;color:#15459c;font:600 16px/1.6 system-ui;text-align:center';
          panel.textContent = words[0];
          var retry = document.createElement('button');
          retry.type = 'button';
          retry.textContent = words[1];
          retry.style.cssText = 'padding:12px 24px;background:#15459c;color:white;border:0;border-radius:24px;font:inherit';
          retry.addEventListener('click',function(){location.reload()});
          panel.appendChild(retry);
          var intro = document.getElementById('spotera-early-intro');
          if (intro) { intro.hidden = true; intro.inert = true; }
          root.before(panel);
          retry.focus();
        }, 10000);

        // Global uncaught error listener to ensure diagnostics are visible if scripts fail
        window.addEventListener('error', function(e) {
          console.warn('[Spotera Runtime Warning]:', e.message || e);
        });
      })();
