# Szprycha — Lab 3 + Lab 4 (API i fetch)

Mini-CMS Szprychy: SQLite, login, panel Bootstrap i cennik z API. Front zachowuje czarno-żółty wygląd z Lab 1–3. Zachowana jest też edycja **czasu realizacji** i instalator `/setup.php` działający w przeglądarce.

## Uruchomienie

Wymagane: PHP 8+ z `pdo_sqlite`. W folderze projektu uruchom serwer PHP, np. `php -S 127.0.0.1:8000`.

- **Pierwsza instalacja:** `http://localhost:8000/setup.php` — ustaw hasło `admin` w przeglądarce.
- **Już działający Lab 3:** nie uruchamiaj instalatora ponownie; `baza.php` sam, jednokrotnie, dodaje kolumnę `popularnosc` do istniejącej bazy. Dane usług i konto zostają.
- Strona: `http://localhost:8000/index.php`
- API: `http://localhost:8000/api.php`
- Logowanie: `http://localhost:8000/login.php`
- Panel: `http://localhost:8000/admin.php`

Wartości popularności dla czterech usług są **przykładowe**, służą tylko do wykresu; nowe wpisy mają domyślną popularność `0`.

## Lab 4: cztery commity

1. `lab4: api.php` — `api.php` zwraca JSON, GET=200, inne metody=405; aktualizacja schematu SQLite.
2. `lab4: fetch` — `app.js` robi `fetch('api.php')`; `index.php` zachowuje tabelę z PHP jako awaryjny fallback; XSS zabezpiecza `textContent`.
3. `lab4: filtr i wykres` — `api.php?max=...` przez `prepare()`, filtr z debounce 300 ms, wykres SVG z `createElementNS`.
4. `lab4: panel przez API` — `admin.js` wysyła JSON metodą POST bez odświeżenia, nowy wiersz przez `textContent`; API zwraca 201, 400, 401, 415 (oraz 403 dla nieprawidłowego tokenu CSRF). Bez JS działa tradycyjne dodawanie w `admin.php`.

## Testy ręczne

1. Otwórz `api.php` i sprawdź JSON z polskimi znakami oraz nagłówek `application/json` (Network → Headers).
2. Otwórz `index.php`: w Network widać `api.php`; wpis `<b>Test</b>` w nazwie pozostaje tekstem.
3. Wpisz `100` w „Maksymalna cena”: tabela i wykres zmieniają się bez odświeżenia. Wpisanie `350` płynnie wysyła jedno żądanie po 300 ms bez pisania.
4. Po zalogowaniu dodaj usługę z `admin.php`: w Network odpowiedź 201, nowy wiersz od razu; czas realizacji i przyciski **Zapisz**/**Usuń** dalej działają.
5. Wyłącz JavaScript i sprawdź, że dodawanie przez zwykły POST w panelu nadal działa.
6. Bez sesji: `curl -i -X POST -H 'Content-Type: application/json' --data '{}' http://localhost:8000/api.php` zwraca 401.

> Bezpieczeństwo: `*.sqlite` w `.gitignore` chroni przed przypadkowym commitem, **nie** przed pobraniem przez WWW. Nie udostępniaj bazy z publicznego katalogu; na publicznym serwerze przenieś ją poza docroot lub zablokuj dostęp. Usuń albo ogranicz `setup.php` po instalacji. Token CSRF w API jest dodatkowym zabezpieczeniem — samo `Content-Type: application/json` nie wystarcza.
