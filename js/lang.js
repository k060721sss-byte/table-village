// 언어 선택 (한국어 / English). 5bunman.kr 사이트의 lang.js "공통" 부분을 그대로 복사한 것.
//   저장 키: localStorage["5bunman.lang"] = "ko" | "en"  (?lang=en 으로 열면 그 언어로 저장)
//   LANG · EN(사전, 키 = 한국어 원문) · tr(ko) · setLang(l)
(function () {
  var KEY = "5bunman.lang";
  var ok = function (v) { return v === "ko" || v === "en"; };
  function pick() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (ok(q)) { localStorage.setItem(KEY, q); return q; }
      var v = localStorage.getItem(KEY);
      if (ok(v)) return v;
    } catch (e) {}
    // 구글·네이버 같은 검색 로봇은 영어 브라우저로 들어온다. 검색 결과에 한국어 제목이 나오게 한국어로 보여준다
    if (/Googlebot|Google-InspectionTool|bingbot|Yeti|Daumoa/i.test(navigator.userAgent)) return "ko";
    return String(navigator.language || "ko").toLowerCase().indexOf("ko") === 0 ? "ko" : "en";
  }
  window.LANG = pick();
  window.EN = window.EN || {};
  document.documentElement.lang = window.LANG;
  window.tr = function (ko) {
    return window.LANG === "en" && Object.prototype.hasOwnProperty.call(window.EN, ko) ? window.EN[ko] : ko;
  };
  window.setLang = function (l) {
    if (!ok(l) || l === window.LANG) return;
    window.LANG = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    document.documentElement.lang = l;
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  };
  // 다른 탭에서 바꿨을 때도 따라간다
  addEventListener("storage", function (e) {
    if (e.key === KEY && ok(e.newValue)) window.setLang(e.newValue);
  });
})();
