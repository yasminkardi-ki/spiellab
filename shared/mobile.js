(() => {
  'use strict';
  const isPairs = document.documentElement.dataset.app === 'paare';
  const key = `spiellab:${isPairs ? 'paare' : 'human-design'}:intro:v1`;
  const steps = isPairs ? [
    ['Zeit für euch zwei', 'Eine Frage. Zwei Menschen. Echte Nähe.', 'Entdeckt 99 Originalfragen in drei Kapiteln: Werte, Nähe und Wachstum. Beginnt leicht und geht nur so tief, wie es sich für euch beide gut anfühlt.'],
    ['Eine Karte, beide antworten', 'Zuhören statt bewerten.', 'Öffnet „Karten“, wählt ein Kapitel oder zieht eine zufällige Frage. Mit „Weiter“ und „Zurück“ blättert ihr durch das gewählte Kapitel. Jede Frage darf übersprungen werden.'],
    ['Euer kleines Ritual', 'Drei Fragen reichen für einen Abend.', 'Lasst einander ausreden und fragt nach. Ihr müsst keine Antworten eingeben. Unter „Regeln“ findet ihr die Anleitung jederzeit wieder.']
  ] : [
    ['Ein neuer Blick auf dich', 'Neugierig bleiben. Selbst entscheiden.', 'Human Design ist ein symbolisches Reflexionswerkzeug, keine wissenschaftlich belegte Persönlichkeitsdiagnose. Die Deutung ist eine Einladung zum Nachdenken, keine Vorgabe.'],
    ['Deine Analyse starten', 'Geburtsdatum, Uhrzeit und Zeitzone.', 'Unter „Analyse“ gibst du deine Daten ein. Wenn du die genaue Geburtszeit nicht kennst, markiere die Unsicherheit. Die Berechnung erfolgt lokal in deinem Browser.'],
    ['Verstehen und mitnehmen', 'Dein Ergebnis gehört dir.', 'Unter „Ergebnis“ kannst du dein Chart lesen und über die vorhandene Druckfunktion als PDF sichern. Die App speichert deine Geburtsdaten nicht dauerhaft. „Wissen“ erklärt die Grundlagen.']
  ];
  const tools = document.createElement('div');
  tools.className = 'app-tools no-print';
  tools.innerHTML = '<button type="button" aria-label="Tutorial und Installation öffnen">?<span>Hilfe</span></button>';
  document.body.append(tools);
  const dialog = document.createElement('dialog');
  dialog.className = 'app-intro';
  dialog.setAttribute('aria-labelledby', 'intro-title');
  dialog.innerHTML = '<div class="intro-body"><div class="intro-top"><span>SPIELLAB · FÜR DEIN IPHONE</span><button type="button" data-close aria-label="Tutorial schließen">×</button></div><img src="/icon-180.png" alt="" width="80" height="80"><p class="intro-count" aria-live="polite"></p><h2 id="intro-title" tabindex="-1"></h2><p class="intro-subtitle"></p><p class="intro-copy"></p><div class="intro-actions"><button type="button" data-back>Zurück</button><button type="button" data-next>Weiter</button></div><div class="intro-footer"><button type="button" data-install>Auf dem iPhone installieren</button><button type="button" data-skip>Überspringen</button></div></div>';
  document.body.append(dialog);
  let step = 0;
  let returnFocus;
  function render(focus = true) {
    const installation = step === steps.length;
    const content = installation ? ['Deine App auf dem Home-Bildschirm', 'Ein Icon. Direkt zu deiner App.', 'Öffne diese Website in Safari auf deinem iPhone. Tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Bestätige mit „Hinzufügen“. Starte die App anschließend über ihr Icon. Nach dem ersten vollständigen Laden ist sie auch offline verfügbar. Dies ist eine Web-App, keine App-Store-App.'] : steps[step];
    dialog.querySelector('.intro-count').textContent = installation ? 'INSTALLATION' : `${step + 1} / ${steps.length}`;
    dialog.querySelector('h2').textContent = content[0];
    dialog.querySelector('.intro-subtitle').textContent = content[1];
    dialog.querySelector('.intro-copy').textContent = content[2];
    dialog.querySelector('[data-back]').hidden = step === 0;
    dialog.querySelector('[data-next]').textContent = installation ? 'Verstanden' : step === steps.length - 1 ? 'Los geht’s' : 'Weiter';
    dialog.querySelector('[data-install]').hidden = installation || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (focus) dialog.querySelector('h2').focus();
  }
  function remember() { try { localStorage.setItem(key, 'done'); } catch { /* Storage may be unavailable in private/restricted browsing. */ } }
  function close() { remember(); dialog.close(); }
  function open(initialStep = 0) { returnFocus = document.activeElement; step = initialStep; render(false); dialog.showModal(); dialog.querySelector('h2').focus(); }
  tools.querySelector('button').addEventListener('click', () => open());
  if (isPairs) document.addEventListener('click', event => {
    if (event.target.closest('[data-app-tutorial]')) open();
    if (event.target.closest('[data-app-install]')) open(steps.length);
  });
  dialog.querySelector('[data-next]').addEventListener('click', () => { if (step >= steps.length - 1) close(); else { step++; render(); } });
  dialog.querySelector('[data-back]').addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
  dialog.querySelector('[data-install]').addEventListener('click', () => { step = steps.length; render(); });
  dialog.querySelector('[data-close]').addEventListener('click', close);
  dialog.querySelector('[data-skip]').addEventListener('click', close);
  dialog.addEventListener('cancel', remember);
  dialog.addEventListener('close', () => { if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus(); });
  let seen = false;
  try { seen = localStorage.getItem(key) === 'done'; } catch { /* The tutorial remains usable without storage. */ }
  if (!seen) open();
  const tabs = document.querySelectorAll('.mobile-tabs a');
  function updateTabs() {
    tabs.forEach(a => { if (a.hash === (location.hash || '#top')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  updateTabs();
  window.addEventListener('hashchange', updateTabs);
  if ('serviceWorker' in navigator) window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* App stays usable online when offline support is unavailable. */ });
  });
})();
