(function () {
  if (window.__terhonHybridLoaded) return;
  window.__terhonHybridLoaded = true;

  var DEFAULT_CONFIG = {
    backendUrl: "https://nations-elect-stationery-coins.trycloudflare.com",
    permanentApiUrl: "https://api.terhon.com",
    apkDownloadUrl: "https://github.com/farulev/terhon-site/releases/latest/download/terhon-latest.apk",
    windowsDownloadUrl: "https://github.com/farulev/terhon-site/releases/latest/download/Terhon.exe",
    telegramBot: "https://t.me/farulevbot"
  };

  var cfg = Object.assign({}, DEFAULT_CONFIG);
  window.TERHON_CONFIG = cfg;

  var isRu = /^\/(terhon-site\/)?ru(\/|$|\.)/.test(location.pathname);
  var basePrefix = location.pathname.indexOf("/terhon-site/") === 0 ? "/terhon-site/" : "/";

  var origFetch = window.fetch.bind(window);
  origFetch(basePrefix + "terhon-config.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (j && j.backendUrl) {
        Object.assign(cfg, j);
      }
    })
    .catch(function () {});

  var offlineBannerShown = false;
  function showOfflineBanner() {
    if (offlineBannerShown) return;
    offlineBannerShown = true;
    var attach = function () {
      if (document.getElementById("terhon-offline-banner")) return;
      var bar = document.createElement("div");
      bar.id = "terhon-offline-banner";
      bar.setAttribute("role", "status");
      bar.style.cssText = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:99999;max-width:92vw;width:540px;background:#111827;color:#f9fafb;border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:12px 16px;font-size:13px;line-height:1.45;box-shadow:0 10px 30px rgba(0,0,0,0.35);display:flex;align-items:flex-start;gap:12px;font-family:system-ui,-apple-system,sans-serif;";
      var msg = isRu
        ? "Бэкенд Terhon (онлайн-чат, личный кабинет) сейчас временно офлайн — сервер на ПК выключен. Сайт, тарифы и скачивание приложений работают 24/7. Поддержка: "
        : "Terhon live backend (web chat, account) is temporarily offline while the host PC is off. The site, pricing, and app downloads work 24/7. Contact: ";
      var text = document.createElement("div");
      text.style.flex = "1";
      text.appendChild(document.createTextNode(msg));
      var a = document.createElement("a");
      a.href = cfg.telegramBot;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "@farulevbot";
      a.style.cssText = "color:#60a5fa;text-decoration:underline;font-weight:500;";
      text.appendChild(a);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "×";
      btn.setAttribute("aria-label", "Close");
      btn.style.cssText = "background:none;border:none;color:#9ca3af;font-size:18px;line-height:1;cursor:pointer;padding:0 2px;";
      btn.onclick = function () { bar.remove(); };
      bar.appendChild(text);
      bar.appendChild(btn);
      document.body.appendChild(bar);
    };
    if (document.body) attach();
    else document.addEventListener("DOMContentLoaded", attach);
  }

  function resolveApiUrl(inputUrl) {
    if (typeof inputUrl !== "string") return null;
    if (inputUrl.indexOf("/api/") === 0) {
      return cfg.backendUrl.replace(/\/+$/, "") + inputUrl;
    }
    if (inputUrl.indexOf(location.origin + "/api/") === 0) {
      return cfg.backendUrl.replace(/\/+$/, "") + inputUrl.slice(location.origin.length);
    }
    return null;
  }

  window.fetch = function (input, init) {
    var urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
    var mapped = resolveApiUrl(urlStr);
    if (!mapped) {
      return origFetch(input, init);
    }
    var opts = Object.assign({}, init || {}, { mode: "cors" });
    return origFetch(mapped, opts)
      .then(function (resp) {
        if (resp.status >= 502 && resp.status <= 530) {
          showOfflineBanner();
        }
        return resp;
      })
      .catch(function () {
        showOfflineBanner();
        var body = JSON.stringify({
          ok: false,
          offline: true,
          error: isRu
            ? "Сервер Terhon временно офлайн. Попробуйте позже или напишите в @farulevbot."
            : "Terhon backend is temporarily offline. Please try again later or message @farulevbot."
        });
        return new Response(body, {
          status: 503,
          headers: { "Content-Type": "application/json" }
        });
      });
  };

  function wireDownloads() {
    var links = document.querySelectorAll('a[href*="/app/terhon-latest.apk"], a[href*="terhon-latest.apk"]');
    links.forEach(function (a) {
      a.href = cfg.apkDownloadUrl;
      if (!a.dataset.terhonWinAdded && /download/.test(location.pathname)) {
        a.dataset.terhonWinAdded = "1";
        var parent = a.parentElement;
        if (parent && !parent.querySelector('a[data-terhon-win="1"]')) {
          var winBtn = document.createElement("a");
          winBtn.dataset.terhonWin = "1";
          winBtn.href = cfg.windowsDownloadUrl;
          winBtn.className = a.className;
          winBtn.style.marginLeft = "10px";
          winBtn.style.marginTop = "8px";
          winBtn.textContent = isRu ? "Скачать для Windows (.exe)" : "Download for Windows (.exe)";
          a.insertAdjacentElement("afterend", winBtn);
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireDownloads);
  } else {
    wireDownloads();
  }
})();
