<?php
header('Content-Type: application/json; charset=utf-8');

$config = require __DIR__ . '/config.php';
$catalogPath = dirname(__DIR__) . '/data/catalog.json';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!file_exists($catalogPath)) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Файл каталога не найден']);
        exit;
    }
    readfile($catalogPath);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $body = json_decode($raw, true);

    $pin = trim((string)($body['pin'] ?? ''));
    $computedHash = hash('sha256', ($config['admin_pin_salt'] ?? '') . $pin);
    if (!is_array($body) || !hash_equals((string)($config['admin_pin_hash'] ?? ''), $computedHash)) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Неверный пароль администратора']);
        exit;
    }

    if (!isset($body['catalog']) || !is_array($body['catalog'])) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Некорректная структура каталога']);
        exit;
    }

    $dir = dirname($catalogPath);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }

    $encoded = json_encode($body['catalog'], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if ($encoded === false || file_put_contents($catalogPath, $encoded, LOCK_EX) === false) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'Не удалось сохранить каталог на сервере']);
        exit;
    }

    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
