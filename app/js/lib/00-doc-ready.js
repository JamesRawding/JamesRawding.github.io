window.docReady = (function () {
  var callbacks = [];
  var ready = document.readyState === "complete";

  function runCallbacks() {
    if (ready) return;
    ready = true;
    callbacks.forEach(function (callback) {
      callback.fn(callback.ctx);
    });
    callbacks = [];
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runCallbacks);
  } else {
    runCallbacks();
  }

  return function (callback, context) {
    if (typeof callback !== "function") {
      throw new TypeError("callback for docReady(fn) must be a function");
    }
    if (ready) {
      callback(context);
    } else {
      callbacks.push({ fn: callback, ctx: context });
    }
  };
})();
