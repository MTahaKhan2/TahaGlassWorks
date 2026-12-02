// Shows the Urdu version when the visitor chose Urdu on the website (kept in localStorage if they allowed preference cookies).
(function () {
  var lang = 'en';
  try { if (localStorage.getItem('lang') === 'ur') lang = 'ur'; } catch (e) { /* storage blocked */ }
  var root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ur' ? 'rtl' : 'ltr';
  if (lang === 'ur') document.title = '404 – صفحہ نہیں ملا | Taha Glass Work';
})();
