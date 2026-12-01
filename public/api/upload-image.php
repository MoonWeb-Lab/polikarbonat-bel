<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$config = require __DIR__ . '/config.php';
$pin = trim((string)($_POST['pin'] ?? ''));
$computedHash = hash('sha256', ($config['admin_pin_salt'] ?? '') . $pin);
if (!hash_equals((string)($config['admin_pin_hash'] ?? ''), $computedHash)) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Неверный пароль администратора']);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Файл не загружен']);
    exit;
}

$file = $_FILES['image'];
if ($file['size'] > 5 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Размер файла не должен превышать 5 МБ']);
    exit;
}

$info = @getimagesize($file['tmp_name']);
if ($info === false) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Файл не является корректным изображением']);
    exit;
}

$mimeToExt = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
];
$mime = $info['mime'] ?? '';
if (!isset($mimeToExt[$mime])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Поддерживаются только JPG, PNG и WebP']);
    exit;
}

$uploadDir = dirname(__DIR__) . '/images/uploads';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$filename = 'item-' . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.' . $mimeToExt[$mime];
$targetPath = $uploadDir . '/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Не удалось сохранить файл на сервере']);
    exit;
}

echo json_encode([
    'ok' => true,
    'url' => '/images/uploads/' . $filename,
]);
