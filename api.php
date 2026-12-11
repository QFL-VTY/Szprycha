<?php
require 'baza.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function odpowiedz(int $kod, array $dane): void {
    http_response_code($kod);
    echo json_encode($dane, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $max = $_GET['max'] ?? '';
    if ($max === '') {
        $uslugi = $pdo->query('SELECT id, nazwa, czas, cena, popularnosc FROM uslugi ORDER BY cena')->fetchAll();
    } else {
        if (!is_string($max) || !ctype_digit($max) || strlen($max) > 9) {
            odpowiedz(400, ['blad' => 'Nieprawidłowy limit ceny.']);
        }
        $z = $pdo->prepare('SELECT id, nazwa, czas, cena, popularnosc FROM uslugi WHERE cena <= :max ORDER BY cena');
        $z->bindValue(':max', (int) $max, PDO::PARAM_INT);
        $z->execute();
        $uslugi = $z->fetchAll();
    }
    odpowiedz(200, $uslugi);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    if (empty($_SESSION['uzytkownik'])) {
        odpowiedz(401, ['blad' => 'Zaloguj się, aby dodać usługę.']);
    }
    $typ = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($typ !== 'application/json') {
        odpowiedz(415, ['blad' => 'Wyślij dane jako application/json.']);
    }
    // Same application/json nie jest pełną ochroną CSRF: wymagamy tokenu sesji.
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($token) || empty($_SESSION['token_api'])
        || !hash_equals($_SESSION['token_api'], $token)) {
        odpowiedz(403, ['blad' => 'Nieprawidłowy token formularza.']);
    }

    $dane = json_decode(file_get_contents('php://input'), true);
    if (!is_array($dane) || json_last_error() !== JSON_ERROR_NONE) {
        odpowiedz(400, ['blad' => 'Nieprawidłowy JSON.']);
    }
    $nazwa = is_string($dane['nazwa'] ?? null) ? trim($dane['nazwa']) : '';
    $czas = is_string($dane['czas'] ?? null) ? trim($dane['czas']) : '';
    if ($czas === '') $czas = 'Do ustalenia';
    $cena = filter_var($dane['cena'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if ($nazwa === '' || strlen($nazwa) > 100 || strlen($czas) > 80 || $cena === false) {
        odpowiedz(400, ['blad' => 'Podaj nazwę (do 100 znaków), czas (do 80 znaków) i cenę większą od zera.']);
    }
    $z = $pdo->prepare('INSERT INTO uslugi (nazwa, czas, cena) VALUES (:nazwa, :czas, :cena)');
    $z->execute(['nazwa' => $nazwa, 'czas' => $czas, 'cena' => $cena]);
    $id = (int) $pdo->lastInsertId();
    $z = $pdo->prepare('SELECT id, nazwa, czas, cena, popularnosc FROM uslugi WHERE id = :id');
    $z->execute(['id' => $id]);
    odpowiedz(201, $z->fetch());
}

header('Allow: GET, POST');
odpowiedz(405, ['blad' => 'Metoda niedozwolona.']);
