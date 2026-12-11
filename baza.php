<?php
// Jedna baza SQLite dla cennika i panelu CMS.
$pdo = new PDO('sqlite:' . __DIR__ . '/szprycha.sqlite');
// Na hostingu z MySQL zmienia się DSN i dane dostępowe:
// new PDO('mysql:host=localhost;dbname=szprycha', 'login', 'haslo');

$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

// Lab 4: stara baza z Lab 3 nie ma jeszcze kolumny popularnosc.
// Dodajemy ją tylko raz, bez usuwania usług i konta administratora.
$kolumny = $pdo->query('PRAGMA table_info(uslugi)')->fetchAll();
if ($kolumny && !in_array('popularnosc', array_column($kolumny, 'name'), true)) {
    $pdo->exec('ALTER TABLE uslugi ADD COLUMN popularnosc INTEGER NOT NULL DEFAULT 0');
    // Dane poglądowe do wykresu: w późniejszych ćwiczeniach można je zmieniać.
    $pdo->exec("UPDATE uslugi SET popularnosc = CASE
        WHEN nazwa LIKE 'Przegląd podstawowy%' THEN 45
        WHEN nazwa LIKE 'Wymiana dętki%' THEN 30
        WHEN nazwa LIKE 'Centrowanie koła%' THEN 15
        WHEN nazwa LIKE 'Przegląd generalny%' THEN 10
        ELSE 0 END");
}

