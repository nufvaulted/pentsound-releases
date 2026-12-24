// Safari adds the page it is on to the Home Screen, so an iPhone goes straight to the app.
if (/iPhone|iPod/.test(navigator.userAgent)) location.replace('https://pentsound-test.pentsound.workers.dev/');
