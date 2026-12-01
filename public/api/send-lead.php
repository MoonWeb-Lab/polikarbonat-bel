<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$config = require __DIR__ . '/config.php';
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Неверный формат данных']);
    exit;
}

$name = trim(strip_tags((string)($data['name'] ?? '')));
$phone = trim(strip_tags((string)($data['phone'] ?? '')));
$product = trim(strip_tags((string)($data['product'] ?? 'Консультация')));
$details = trim(strip_tags((string)($data['details'] ?? '')));
$paymentType = trim(strip_tags((string)($data['paymentType'] ?? 'Обычный заказ')));
$pageUrl = trim(strip_tags((string)($data['pageUrl'] ?? '')));

if ($phone === '' || mb_strlen($phone) < 7) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Укажите корректный номер телефона']);
    exit;
}

$to = $config['lead_email'];
$subject = '=?UTF-8?B?' . base64_encode('Новая заявка с сайта ' . $config['site_name']) . '?=';
$bodyLines = [
    "Новая заявка с сайта {$config['site_name']}",
    "----------------------------------------",
    "Имя: " . ($name !== '' ? $name : 'Не указано'),
    "Телефон: {$phone}",
    "Товар / тема: {$product}",
    "Детали: " . ($details !== '' ? $details : '—'),
    "Тип оплаты: {$paymentType}",
    "Страница: {$pageUrl}",
    "Дата: " . date('Y-m-d H:i:s'),
];
$body = implode("\r\n", $bodyLines);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: noreply@' . ($_SERVER['HTTP_HOST'] ?? 'polikarbonat.bel'),
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

$logEntry = json_encode([
    'name' => $name,
    'phone' => $phone,
    'product' => $product,
    'details' => $details,
    'paymentType' => $paymentType,
    'pageUrl' => $pageUrl,
    'mailSent' => $sent,
    'createdAt' => date('c'),
], JSON_UNESCAPED_UNICODE) . "\n";

@file_put_contents(__DIR__ . '/leads.jsonl', $logEntry, FILE_APPEND | LOCK_EX);

echo json_encode([
    'ok' => true,
    'mailSent' => $sent,
]);
