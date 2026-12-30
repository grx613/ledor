// Все страницы: кнопка «Скачать» в шапке на телефоне ведёт прямо в свой магазин; стрелки галереи скриншотов (главная,
// с учётом RTL); закрытие меню языков по клику вне его.
(function () {
  // Android → Google Play, iPhone и iPad → App Store (iPad в Safari называет себя Маком — узнаём по сенсорному экрану).
  // Компьютер, Huawei/HarmonyOS и Fire без Google Play, без JavaScript — как в разметке: к значкам и APK (#download).
  var dl = document.querySelector('.top a[data-play]');
  var ua = navigator.userAgent;
  if (dl && !/HarmonyOS|OpenHarmony|HuaweiBrowser|HMSCore|Silk\//i.test(ua)) {
    if (/Android/i.test(ua)) dl.href = dl.dataset.play;
    else if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) dl.href = dl.dataset.appstore;
  }

  // Заход по адресу с якорем (…/#download): браузер прокручивает к нему до загрузки шрифта Rubik, а со шрифтом текст выше
  // становится ниже или выше — и цель уезжает под шапку. После загрузки шрифта подводим её ещё раз, если человек сам
  // ещё не прокручивал страницу.
  var target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) {
    var moved = false;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { addEventListener(e, function () { moved = true; }, { once: true, passive: true }); });
    var again = function () { if (!moved) target.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { requestAnimationFrame(again); });
    addEventListener('load', again, { once: true });
  }

  var shots = document.getElementById('shots');
  var rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  document.querySelectorAll('[data-scroll]').forEach(function (b) {
    b.addEventListener('click', function () { shots.scrollBy({ left: Number(b.dataset.scroll) * 260 * rtl, behavior: 'smooth' }); });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.langs[open]').forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });
})();
