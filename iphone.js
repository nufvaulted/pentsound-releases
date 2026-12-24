// Safari adds the page it is on to the Home Screen, so on an iPhone the install
// buttons open the app's own page, where it is added from.
if (/iPhone|iPod/.test(navigator.userAgent)) {
  const app = 'https://pentsound-test.pentsound.workers.dev/', go = document.getElementById('go');
  // This page was put on the Home Screen instead of the app.
  if (navigator.standalone) location.replace(app);
  document.querySelectorAll('[data-app]').forEach(a => { a.href = app; });
  go.hidden = false;
  go.nextElementSibling.hidden = true;
}
