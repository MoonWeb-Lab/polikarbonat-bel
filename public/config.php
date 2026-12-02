<?php
// Конфигурация и единое JSON-хранилище сайта поликарбонат.бел (без MySQL)
declare(strict_types=1);

if (!defined('POLIKARBONAT_DATA_FILE')) {
    define('POLIKARBONAT_DATA_FILE', __DIR__ . '/data/catalog.json');
}
if (!defined('POLIKARBONAT_PIN_SALT')) {
    define('POLIKARBONAT_PIN_SALT', 'polikarbonat-bel-admin-salt-v1::');
}
if (!defined('POLIKARBONAT_PIN_HASH')) {
    define('POLIKARBONAT_PIN_HASH', '187dfe7b6de8faf5f9866e54d50fbce636617330149ce59e069684c57a46577d');
}
if (!defined('POLIKARBONAT_DEFAULT_EMAIL')) {
    define('POLIKARBONAT_DEFAULT_EMAIL', 'vladgaluhin260@gmail.com');
}

function get_site_config_data(): array
{
    if (file_exists(POLIKARBONAT_DATA_FILE)) {
        $raw = @file_get_contents(POLIKARBONAT_DATA_FILE);
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }
    }

    return [
        'updatedAt' => date('Y-m-d'),
        'leadSettings' => [
            'email' => POLIKARBONAT_DEFAULT_EMAIL,
        ],
        'products' => [],
        'accessories' => [],
    ];
}

function get_lead_recipient_email(): string
{
    $cfg = get_site_config_data();
    $email = trim((string)($cfg['leadSettings']['email'] ?? ''));
    if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return $email;
    }
    return POLIKARBONAT_DEFAULT_EMAIL;
}

function verify_admin_pin_hash(string $pin): bool
{
    $computed = hash('sha256', POLIKARBONAT_PIN_SALT . trim($pin));
    return hash_equals(POLIKARBONAT_PIN_HASH, $computed);
}

$scriptFilename = (string)($_SERVER['SCRIPT_FILENAME'] ?? '');
$isDirectCall = $scriptFilename !== '' && realpath(__FILE__) === realpath($scriptFilename);

if ($isDirectCall) {
    header('Content-Type: application/json; charset=utf-8');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        if (!file_exists(POLIKARBONAT_DATA_FILE)) {
            $dir = dirname(POLIKARBONAT_DATA_FILE);
            if (!is_dir($dir)) {
                @mkdir($dir, 0755, true);
            }
            $defaultJson = json_encode(get_site_config_data(), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            if ($defaultJson !== false) {
                @file_put_contents(POLIKARBONAT_DATA_FILE, $defaultJson, LOCK_EX);
            }
            echo $defaultJson ?: '{}';
            exit;
        }
        readfile(POLIKARBONAT_DATA_FILE);
        exit;
    }

    if ($method === 'POST') {
        if (isset($_FILES['image'])) {
            $pin = (string)($_POST['pin'] ?? '');
            if (!verify_admin_pin_hash($pin)) {
                http_response_code(401);
                echo json_encode(['ok' => false, 'error' => 'Неверный пароль администратора'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            $file = $_FILES['image'];
            if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Ошибка загрузки изображения'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            if (($file['size'] ?? 0) > 8 * 1024 * 1024) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Размер файла не должен превышать 8 МБ'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            $info = @getimagesize((string)$file['tmp_name']);
            if ($info === false) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Файл не является корректным изображением'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            $mimeToExt = [
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp',
            ];
            $mime = (string)($info['mime'] ?? '');
            if (!isset($mimeToExt[$mime])) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Поддерживаются только JPG, PNG и WebP'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            $uploadDir = __DIR__ . '/uploads';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }

            $filename = 'item-' . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.' . $mimeToExt[$mime];
            $targetPath = $uploadDir . '/' . $filename;

            if (!move_uploaded_file((string)$file['tmp_name'], $targetPath)) {
                http_response_code(500);
                echo json_encode(['ok' => false, 'error' => 'Не удалось сохранить файл в uploads/'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            echo json_encode([
                'ok' => true,
                'url' => '/uploads/' . $filename,
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $raw = file_get_contents('php://input');
        $body = json_decode((string)$raw, true);
        $pin = (string)($body['pin'] ?? '');

        if (!is_array($body) || !verify_admin_pin_hash($pin)) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Неверный пароль администратора'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        if (!isset($body['catalog']) || !is_array($body['catalog'])) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Некорректная структура данных сайта'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $dir = dirname(POLIKARBONAT_DATA_FILE);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $encoded = json_encode($body['catalog'], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        if ($encoded === false || file_put_contents(POLIKARBONAT_DATA_FILE, $encoded, LOCK_EX) === false) {
            http_response_code(500);
            echo json_encode(['ok' => false, 'error' => 'Не удалось сохранить данные в JSON-файл на сервере'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
        exit;
    }

    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}
