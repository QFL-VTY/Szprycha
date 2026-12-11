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

header('Allow: GET');
odpowiedz(405, ['blad' => 'Metoda niedozwolona.']);
