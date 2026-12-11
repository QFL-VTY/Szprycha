// Menu mobilne z poprzednich laboratoriów.
const przycisk = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav-list');
przycisk.addEventListener('click', function () {
    const otwarte = menu.classList.toggle('menu--open');
    przycisk.setAttribute('aria-expanded', otwarte);
});

const statusInfo = document.querySelector('#status');
const tabelaUslug = document.querySelector('#cennik-tbody');

function pokazTabele(uslugi) {
    const fragment = document.createDocumentFragment();

    uslugi.forEach(function (usluga) {
        const tr = document.createElement('tr');
        const nazwa = document.createElement('td');
        nazwa.textContent = usluga.nazwa; // Nie innerHTML: nazwy z bazy nie uruchamiają HTML.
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
        td.textContent = 'Brak usług.';
        tr.append(td);
        fragment.append(tr);
    }

    tabelaUslug.replaceChildren(fragment);
}

async function wczytajUslugi() {
    try {
        const odpowiedz = await fetch('api.php');
        if (!odpowiedz.ok) throw new Error('HTTP ' + odpowiedz.status);
        const uslugi = await odpowiedz.json();
        pokazTabele(uslugi);
        statusInfo.textContent = '';
    } catch (blad) {
        // Zostawiamy tabelę wygenerowaną przez PHP (Lab 3).
        statusInfo.textContent = 'Nie udało się wczytać cennika.';
    }
}

wczytajUslugi();
