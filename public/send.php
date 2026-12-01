<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Метод не поддерживается'], JSON_UNESCAPED_UNICODE);
    exit;
}

require_once __DIR__ . '/config.php';

$raw = file_get_contents('php://input');
$data = json_decode((string)$raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Некорректный формат данных'], JSON_UNESCAPED_UNICODE);
    exit;
}

$clean = static function ($value): string {
    return trim(strip_tags((string)($value ?? '')));
};

$esc = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$name = $clean($data['name'] ?? '');
$phone = $clean($data['phone'] ?? '');
$product = $clean($data['product'] ?? 'Заявка с сайта');
$variant = $clean($data['variant'] ?? '');
$details = $clean($data['details'] ?? '');
$paymentType = $clean($data['paymentType'] ?? 'Уточнить при звонке');
$totalPrice = $clean($data['totalPrice'] ?? '');
$pageUrl = $clean($data['pageUrl'] ?? '');

$phoneDigits = preg_replace('/\D/', '', $phone) ?? '';
if (strlen($phoneDigits) < 7) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Введите корректный номер телефона'], JSON_UNESCAPED_UNICODE);
    exit;
}

$to = get_lead_recipient_email();
$rawHost = (string)($_SERVER['HTTP_HOST'] ?? 'polikarbonat.bel');
$safeHost = preg_replace('/[^a-zA-Z0-9.-]/', '', $rawHost) ?: 'polikarbonat.bel';
$fromEmail = 'noreply@' . $safeHost;

$subjectPlain = "Новая заявка с сайта поликарбонат.бел — {$product}";
if (function_exists('mb_encode_mimeheader')) {
    $encodedSubject = mb_encode_mimeheader($subjectPlain, 'UTF-8', 'B');
} else {
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subjectPlain) . '?=';
}

$fromNameEncoded = '=?UTF-8?B?' . base64_encode('поликарбонат.бел') . '?=';
$dateFormatted = date('d.m.Y H:i:s');

$rows = [
    ['Товар / тема', $product],
];
if ($variant !== '') {
    $rows[] = ['Длина / комплектация', $variant];
}
if ($details !== '') {
    $rows[] = ['Параметры и состав', nl2br($esc($details))];
} else {
    $rows[] = ['Параметры и состав', '—'];
}
$rows[] = ['Имя клиента', $name !== '' ? $esc($name) : 'Не указано'];
$rows[] = ['Телефон', '<a href="tel:' . $esc($phone) . '" style="color:#1F6E3D;font-weight:bold;text-decoration:none;">' . $esc($phone) . '</a>'];
$rows[] = ['Способ оплаты', $esc($paymentType)];
if ($totalPrice !== '') {
    $rows[] = ['Итоговая сумма', '<strong>' . $esc($totalPrice) . '</strong>'];
}
if ($pageUrl !== '') {
    $rows[] = ['Страница отправки', $esc($pageUrl)];
}
$rows[] = ['Дата и время', $esc($dateFormatted)];

$tableRowsHtml = '';
foreach ($rows as $idx => [$label, $val]) {
    if ($idx === 0) {
        $val = $esc($val);
    } elseif ($idx === 1 && $variant !== '') {
        $val = $esc($val);
    }
    $bg = $idx % 2 === 0 ? '#FFFFFF' : '#F7F8F5';
    $tableRowsHtml .= "<tr style=\"background-color:{$bg};\">"
        . "<td style=\"padding:10px 14px;border-bottom:1px solid #E3E8DE;color:#6C7B70;font-size:13px;width:190px;vertical-align:top;\">{$esc($label)}</td>"
        . "<td style=\"padding:10px 14px;border-bottom:1px solid #E3E8DE;color:#111813;font-size:14px;vertical-align:top;\">{$val}</td>"
        . "</tr>";
}

$htmlBody = '<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"></head>'
    . '<body style="margin:0;padding:24px;background-color:#F7F8F5;font-family:Arial,Helvetica,sans-serif;color:#111813;">'
    . '<div style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #DCE4D5;border-radius:14px;overflow:hidden;">'
    . '<div style="background-color:#1F6E3D;padding:18px 22px;color:#FFFFFF;">'
    . '<h2 style="margin:0;font-size:18px;font-weight:700;">Новая заявка с сайта поликарбонат.бел</h2>'
    . '</div>'
    . '<table style="width:100%;border-collapse:collapse;">'
    . $tableRowsHtml
    . '</table>'
    . '<div style="padding:12px 18px;background-color:#F3F6EF;font-size:12px;color:#6C7B70;">'
    . 'Письмо сформировано автоматически формой заказа на сайте поликарбонат.бел.'
    . '</div>'
    . '</div>'
    . '</body></html>';

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    "From: {$fromNameEncoded} <{$fromEmail}>",
    "Reply-To: {$fromEmail}",
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($to, $encodedSubject, $htmlBody, implode("\r\n", $headers));

$logEntry = json_encode([
    'name' => $name,
    'phone' => $phone,
    'product' => $product,
    'variant' => $variant,
    'details' => $details,
    'paymentType' => $paymentType,
    'totalPrice' => $totalPrice,
    'pageUrl' => $pageUrl,
    'to' => $to,
    'mailSent' => $sent,
    'createdAt' => date('c'),
], JSON_UNESCAPED_UNICODE) . "\n";
@file_put_contents(__DIR__ . '/data/leads.jsonl', $logEntry, FILE_APPEND | LOCK_EX);

if (!$sent) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Не удалось отправить заявку с сервера. Пожалуйста, позвоните по номеру +375 (29) 846-65-65.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
