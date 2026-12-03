// Popup z zapisem na newsletter — dwie wersje do testu A/B: A = rabat 10%, B = checklista.
// Strona jest pokazowa: adres e-mail nie jest nigdzie wysyłany ani zapisywany.
//
// Kiedy się pokazuje: dopiero po zamknięciu banera cookies; komputer — po 12 s aktywnej wizyty, telefon — po
// przewinięciu połowy strony (najpierw mały pasek u dołu, formularz rozwija się po dotknięciu).
// Gdzie: strona główna, działy, Strefa Wiedzy. Nie: koszyk i karta produktu, ankieta, strony informacyjne.
// Po zamknięciu przerwa 7 dni, po zapisie nie wraca.
// Pokaz na zajęciach: ?popup=a albo ?popup=b otwiera wybraną wersję od razu, ?popup=reset czyści zapis.

const WERSJE = {
  a: {
    etykieta: 'a_rabat10',
    naglowek: 'Jeszcze nie subskrypcja?<br />Pierwsze zakupy −10%',
    opis: 'Sprawdź produkt jednorazowo, bez zobowiązań. Zapisz się na newsletter, a wyślemy Ci kod.',
    przycisk: 'Odbieram kod −10%',
    znaczek: '−10%',
    pasek: 'Pierwsze zakupy −10%',
    drobne: 'Kod na pierwsze zamówienie jednorazowe. Nie łączy się z innymi rabatami.',
    gotowe: 'W prawdziwym sklepie wysłalibyśmy teraz e-mail z linkiem potwierdzającym, a po kliknięciu kod −10%.',
    dalej: ['./sklep.html', 'Przejdź do sklepu'],
  },
  b: {
    etykieta: 'b_checklista',
    naglowek: 'Jak dobrać suplementy do celu?<br />5 pytań przed zakupem',
    opis: 'Nie przepłacaj za zbędne produkty. Zapisz się na newsletter, a wyślemy Ci checklistę.',
    przycisk: 'Odbieram checklistę',
    znaczek: '5 pytań',
    pasek: '5 pytań przed zakupem',
    drobne: 'Checklista w e-mailu po potwierdzeniu zapisu.',
    gotowe: 'W prawdziwym sklepie wysłalibyśmy teraz e-mail z linkiem potwierdzającym, a po kliknięciu checklistę.',
    dalej: ['./strefa-wiedzy.html', 'Przejdź do Strefy Wiedzy'],
  },
};

const CZAS_MS = 12000;
const PRZERWA_DNI = 7;
const KLUCZ = 'bh-popup';
const czytaj = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) || {}; } catch { return {}; } };
const zapisz = (zmiana) => { try { localStorage.setItem(KLUCZ, JSON.stringify({ ...czytaj(), ...zmiana })); } catch { /* tryb prywatny: trudno */ } };

const parametry = new URLSearchParams(location.search);
const pokaz = parametry.get('popup');
if (pokaz === 'reset') { try { localStorage.removeItem(KLUCZ); } catch { /* nic */ } }
const wymuszona = WERSJE[pokaz] ? pokaz : null;

// Adres bez nazwy pliku (…/Bio-Health/) to strona główna. GitHub Pages działa też bez końcówki „.html”.
const strona = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
const BEZ_POPUPU = ['produkt', 'ankieta', 'informacje'];
const telefon = () => window.matchMedia('(max-width: 700px)').matches;

const GRAFIKA = `
  <svg class="nl-produkty" viewBox="0 0 220 190" aria-hidden="true">
    <ellipse cx="112" cy="172" rx="98" ry="10" fill="#161a33" opacity=".14"/>
    <path d="M28 46h74l10 124H18z" fill="#161a33"/><rect x="32" y="30" width="66" height="18" rx="4" fill="#2c3157"/>
    <rect x="34" y="82" width="62" height="50" rx="8" fill="#fff"/><text x="65" y="112" text-anchor="middle" font-size="13" font-weight="750" fill="#161a33">BIAŁKO</text>
    <rect x="122" y="66" width="56" height="18" rx="6" fill="#8c4f17"/><rect x="114" y="80" width="72" height="90" rx="14" fill="#c27a36"/>
    <rect x="121" y="104" width="58" height="42" rx="8" fill="#fff"/><text x="150" y="129" text-anchor="middle" font-size="9" font-weight="750" fill="#161a33">KREATYNA</text>
  </svg>`;

const LOGO = `
  <span class="nl-logo" aria-hidden="true"><svg viewBox="0 0 100 100"><path class="lz-petla" d="M79.11 25.57 A38 38 0 1 1 25.57 20.89" fill="none" stroke-width="12" stroke-linecap="round"/><path class="lz-grot" d="M36.5 11.4 L31.6 32.6 L15.2 13.3 Z" stroke-width="2" stroke-linejoin="round"/><g transform="rotate(-40 50 53)"><path class="lz-k1" d="M49 43 H38 A10 10 0 0 0 38 63 H49 Z"/><path class="lz-k2" d="M51 43 H62 A10 10 0 0 1 62 63 H51 Z"/></g></svg><b>BIO<i>&amp;</i>HEALTH</b></span>`;

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function otworz(klucz) {
  if (document.querySelector('.nl')) return;
  const w = WERSJE[klucz];
  const powrot = document.activeElement;
  const el = document.createElement('section');
  el.className = 'nl';
  el.dataset.wersja = w.etykieta;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', 'nl-tytul');
  el.innerHTML = `
    <div class="nl-pasek">
      <button type="button" class="nl-rozwin" aria-expanded="false" aria-controls="nl-okno"><span><b>${w.pasek}</b><small>za zapis na newsletter</small></span><span class="nl-rozwin-cta">Odbierz</span></button>
      <button type="button" class="nl-x" data-nl-zamknij aria-label="Zamknij">${X}</button>
    </div>
    <div class="nl-okno" id="nl-okno">
      <div class="nl-grafika">${GRAFIKA}<span class="nl-znaczek">${w.znaczek}</span></div>
      <div class="nl-tresc">
        ${LOGO}
        <h2 id="nl-tytul" tabindex="-1">${w.naglowek}</h2>
        <p class="nl-opis">${w.opis}</p>
        <form class="nl-form" novalidate>
          <label class="nl-ukryte" for="nl-email">Adres e-mail</label>
          <input type="email" id="nl-email" name="email" autocomplete="email" placeholder="Twój e-mail" aria-describedby="nl-komunikat" required />
          <label class="nl-zgoda"><input type="checkbox" id="nl-zgoda" required /><span>Chcę otrzymywać informacje o nowościach i promocjach Bio &amp; Health e-mailem. Mogę w każdej chwili zrezygnować.</span></label>
          <p class="nl-komunikat" id="nl-komunikat" role="status"></p>
          <button type="submit" class="nl-cta">${w.przycisk}</button>
          <button type="button" class="nl-pozniej" data-nl-zamknij>Nie teraz</button>
          <p class="nl-drobne">${w.drobne} Formularz pokazowy: nic nie wysyłamy. <a href="./informacje.html">Prywatność</a></p>
        </form>
      </div>
      <button type="button" class="nl-x" data-nl-zamknij aria-label="Zamknij">${X}</button>
    </div>`;
  document.body.append(el);
  setTimeout(() => el.classList.add('nl--widoczny'), 40); // nie rAF: w karcie w tle klatki nie lecą i okienko zostałoby niewidoczne

  const rozwin = el.querySelector('.nl-rozwin');
  const email = el.querySelector('#nl-email');
  const zgoda = el.querySelector('#nl-zgoda');
  const komunikat = el.querySelector('#nl-komunikat');
  let zapisany = false;

  function zamknij() {
    if (!zapisany) zapisz({ zamkniety: Date.now() });
    document.removeEventListener('keydown', naEsc);
    if (el.contains(document.activeElement) && powrot?.isConnected) powrot.focus({ preventScroll: true });
    el.remove();
  }
  function naEsc(e) { if (e.key === 'Escape') zamknij(); }
  document.addEventListener('keydown', naEsc);

  el.addEventListener('click', (e) => { if (e.target.closest('[data-nl-zamknij]')) zamknij(); });
  rozwin.addEventListener('click', () => {
    el.classList.add('nl--rozwiniety');
    rozwin.setAttribute('aria-expanded', 'true');
    el.querySelector('#nl-tytul').focus({ preventScroll: true });
  });

  function blad(tekst, pole) { komunikat.textContent = tekst; pole.setAttribute('aria-invalid', 'true'); pole.focus(); }
  el.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    email.removeAttribute('aria-invalid');
    zgoda.removeAttribute('aria-invalid');
    if (!email.value.trim() || !email.checkValidity()) { blad('Wpisz adres e-mail w formacie jan@example.com.', email); return; }
    if (!zgoda.checked) { blad('Zaznacz zgodę, żeby zapisać się na newsletter.', zgoda); return; }
    // Pokaz: adresu nie wysyłamy ani nie zapisujemy — tylko informację, że popup ma już nie wracać.
    zapisany = true;
    zapisz({ zapisany: true });
    const tresc = el.querySelector('.nl-tresc');
    tresc.innerHTML = `${LOGO}<h2 id="nl-tytul" tabindex="-1">Jeszcze jeden krok: potwierdź e-mail</h2><p class="nl-opis">${w.gotowe}</p><p class="nl-drobne">To formularz pokazowy: nic nie wysłaliśmy.</p><a class="nl-cta" href="${w.dalej[0]}">${w.dalej[1]}</a>`;
    tresc.querySelector('h2').focus({ preventScroll: true });
  });
}

// Stały wariant dla tej samej osoby: losowanie 50/50 przy pierwszym pokazaniu
function wersjaOsoby() {
  const stan = czytaj();
  if (WERSJE[stan.wersja]) return stan.wersja;
  const wersja = Math.random() < 0.5 ? 'a' : 'b';
  zapisz({ wersja });
  return wersja;
}

function poCookies(zrob) {
  if (!document.querySelector('.cookies')) { zrob(); return; }
  const obserwator = new MutationObserver(() => {
    if (!document.querySelector('.cookies')) { obserwator.disconnect(); zrob(); }
  });
  obserwator.observe(document.body, { childList: true });
}

function czekajNaMoment(zrob) {
  let zrobione = false;
  const raz = () => { if (!zrobione && !document.querySelector('.cookies')) { zrobione = true; zrob(); } };
  const doPrzewiniecia = document.documentElement.scrollHeight - window.innerHeight;
  if (telefon() && doPrzewiniecia > window.innerHeight * 0.5) {
    const naScroll = () => {
      const cala = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= cala * 0.5) { window.removeEventListener('scroll', naScroll); raz(); }
    };
    window.addEventListener('scroll', naScroll, { passive: true });
    naScroll();
    return;
  }
  // „aktywna wizyta”: sekundy liczymy tylko, gdy karta jest widoczna
  let ms = 0;
  const licznik = setInterval(() => {
    if (document.visibilityState === 'visible') ms += 500;
    if (ms >= CZAS_MS && !document.querySelector('.cookies')) { clearInterval(licznik); raz(); }
  }, 500);
}

if (!parametry.has('druk') && !parametry.has('zrzut')) {
  if (wymuszona) poCookies(() => otworz(wymuszona));
  else if (!BEZ_POPUPU.includes(strona)) {
    const stan = czytaj();
    const przerwa = stan.zamkniety && Date.now() - stan.zamkniety < PRZERWA_DNI * 864e5;
    if (!stan.zapisany && !przerwa) poCookies(() => czekajNaMoment(() => otworz(wersjaOsoby())));
  }
}
