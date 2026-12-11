// Menu mobilne z poprzednich laboratoriów.
const przycisk = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav-list');
przycisk.addEventListener('click', function () {
    const otwarte = menu.classList.toggle('menu--open');
    przycisk.setAttribute('aria-expanded', otwarte);
});

const statusInfo = document.querySelector('#status');
const tabelaUslug = document.querySelector('#cennik-tbody');
const poleMax = document.querySelector('#max');
const wykres = document.querySelector('#wykres');
const SVG_NS = 'http://www.w3.org/2000/svg';

function pokazTabele(uslugi) {
    const fragment = document.createDocumentFragment();

    uslugi.forEach(function (usluga) {
        const tr = document.createElement('tr');
        const nazwa = document.createElement('td');
        nazwa.textContent = usluga.nazwa; // Bez innerHTML: ochrona przed XSS.
        const czas = document.createElement('td');
        czas.textContent = usluga.czas;
        const cena = document.createElement('td');
        cena.textContent = usluga.cena + ' zł';
        tr.append(nazwa, czas, cena);
        fragment.append(tr);
    });

    if (uslugi.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 3;
        td.textContent = 'Brak usług dla wybranego limitu.';
        tr.append(td);
        fragment.append(tr);
    }

    tabelaUslug.replaceChildren(fragment);
}

function rysujWykres(uslugi) {
    wykres.replaceChildren();
    const wysokosc = Math.max(70, uslugi.length * 40 + 10);
    wykres.setAttribute('viewBox', '0 0 600 ' + wysokosc);

    if (uslugi.length === 0) {
        const napis = document.createElementNS(SVG_NS, 'text');
        napis.setAttribute('x', 12);
        napis.setAttribute('y', 35);
        napis.textContent = 'Brak danych do wykresu.';
        wykres.append(napis);
        return;
    }

    const najwieksza = Math.max(1, ...uslugi.map(u => Number(u.popularnosc) || 0));
    uslugi.forEach(function (usluga, i) {
        const y = i * 40;
        const popularnosc = Number(usluga.popularnosc) || 0;
        const etykieta = document.createElementNS(SVG_NS, 'text');
        etykieta.setAttribute('x', 10);
        etykieta.setAttribute('y', y + 22);
        etykieta.textContent = usluga.nazwa.length > 26
            ? usluga.nazwa.slice(0, 25) + '…' : usluga.nazwa;

        const pasek = document.createElementNS(SVG_NS, 'rect');
        pasek.setAttribute('x', 240);
        pasek.setAttribute('y', y);
        const dlugosc = popularnosc / najwieksza * 290;
        pasek.setAttribute('width', dlugosc);
        pasek.setAttribute('height', 28);
        pasek.setAttribute('fill', '#ffcc00');

        const wynik = document.createElementNS(SVG_NS, 'text');
        wynik.setAttribute('x', 245 + dlugosc);
        wynik.setAttribute('y', y + 22);
        wynik.textContent = popularnosc;
        wykres.append(etykieta, pasek, wynik);
    });
}

let numerZapytania = 0;
async function wczytajUslugi(max = '') {
    const numer = ++numerZapytania;
    const adres = max === '' ? 'api.php' : 'api.php?max=' + encodeURIComponent(max);
    try {
        const odpowiedz = await fetch(adres);
        if (!odpowiedz.ok) throw new Error('HTTP ' + odpowiedz.status);
        const uslugi = await odpowiedz.json();
        if (numer !== numerZapytania) return; // Starsza odpowiedź nie nadpisze nowszej.
        pokazTabele(uslugi);
        rysujWykres(uslugi);
        statusInfo.textContent = '';
    } catch (blad) {
        if (numer === numerZapytania) {
            statusInfo.textContent = 'Nie udało się wczytać cennika.';
        }
    }
}

let opoznienie;
poleMax.addEventListener('input', function () {
    clearTimeout(opoznienie);
    opoznienie = setTimeout(function () {
        wczytajUslugi(poleMax.value.trim());
    }, 300);
});

wczytajUslugi();
