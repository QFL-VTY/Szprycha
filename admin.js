// Lab 4: dodawanie bez przeładowania; bez JavaScriptu działa formularz z admin.php.
const formularzDodaj = document.querySelector('#formularz-dodaj');
const listaUslug = document.querySelector('#lista-uslug');
const komunikat = document.querySelector('#admin-status');

function poleUkryte(nazwa, wartosc) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = nazwa;
    input.value = wartosc;
    return input;
}

function dodajWiersz(usluga) {
    const tr = document.createElement('tr');
    const nazwa = document.createElement('td');
    nazwa.textContent = usluga.nazwa; // Użytkownik może wpisać <b>Test</b>: to nadal tekst.

    const czasTd = document.createElement('td');
    const czasForm = document.createElement('form');
    czasForm.method = 'post';
    czasForm.className = 'd-flex align-items-center gap-2';
    const czasInput = document.createElement('input');
    czasInput.name = 'czas';
    czasInput.value = usluga.czas;
    czasInput.maxLength = 80;
    czasInput.required = true;
    czasInput.className = 'form-control form-control-sm';
    czasInput.style.minWidth = '150px';
    czasInput.setAttribute('aria-label', 'Czas realizacji: ' + usluga.nazwa);
    const zapisz = document.createElement('button');
    zapisz.type = 'submit';
    zapisz.className = 'btn btn-sm btn-outline-dark text-nowrap';
    zapisz.textContent = 'Zapisz';
    czasForm.append(poleUkryte('akcja', 'edytuj_czas'), poleUkryte('id', usluga.id), czasInput, zapisz);
    czasTd.append(czasForm);

    const cena = document.createElement('td');
    cena.className = 'text-nowrap';
    cena.textContent = usluga.cena + ' zł';

    const akcja = document.createElement('td');
    const usunForm = document.createElement('form');
    usunForm.method = 'post';
    usunForm.className = 'd-inline';
    const usun = document.createElement('button');
    usun.type = 'submit';
    usun.className = 'btn btn-sm btn-outline-danger';
    usun.textContent = 'Usuń';
    usunForm.append(poleUkryte('akcja', 'usun'), poleUkryte('id', usluga.id), usun);
    akcja.append(usunForm);

    tr.append(nazwa, czasTd, cena, akcja);
    listaUslug.append(tr);
    document.querySelector('#brak-uslug')?.remove();
}

function pokazKomunikat(tresc, sukces) {
    komunikat.textContent = tresc;
    komunikat.className = 'alert ' + (sukces ? 'alert-success' : 'alert-danger');
}

formularzDodaj.addEventListener('submit', async function (event) {
    event.preventDefault();
    const przyciskDodaj = formularzDodaj.querySelector('button[type="submit"]');
    przyciskDodaj.disabled = true;

    const nazwa = formularzDodaj.elements['nazwa'].value.trim();
    const czas = formularzDodaj.elements['czas'].value.trim();
    const cena = Number(formularzDodaj.elements['cena'].value);
    const token = formularzDodaj.elements['token_api'].value;
    try {
        const odpowiedz = await fetch('api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
            body: JSON.stringify({ nazwa, czas, cena }),
        });
        const wynik = await odpowiedz.json();
        if (!odpowiedz.ok) throw new Error(wynik.blad || 'HTTP ' + odpowiedz.status);
        if (odpowiedz.status === 201) {
            dodajWiersz(wynik);
            formularzDodaj.reset();
            pokazKomunikat('Usługa dodana bez przeładowania.', true);
        }
    } catch (blad) {
        pokazKomunikat(blad.message || 'Nie udało się dodać usługi.', false);
    } finally {
        przyciskDodaj.disabled = false;
    }
});
