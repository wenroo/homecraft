<?php
// Drupal 的 web/homecraft 与私有资料目录位于不同的公开范围。
$directory = dirname(__DIR__, 2) . '/homecraft-documents';
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');

$pin = @file_get_contents($directory . '/.pin');
if ($pin === false || trim($pin) === '') {
    http_response_code(503);
    exit;
}

session_name('homecraft_documents');
session_start([
    'cookie_path' => $_SERVER['SCRIPT_NAME'],
    'cookie_httponly' => true,
    'cookie_secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'cookie_samesite' => 'Strict',
    'use_strict_mode' => true,
]);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (($_POST['lock'] ?? '') === '1') {
        $_SESSION = [];
        session_destroy();
        setcookie(session_name(), '', ['expires' => 1, 'path' => $_SERVER['SCRIPT_NAME']]);
        http_response_code(204);
        exit;
    }
    $input = $_POST['pin'] ?? '';
    if (!is_string($input) || !hash_equals(trim($pin), $input)) {
        http_response_code(401);
        exit;
    }
    session_regenerate_id(true);
    $_SESSION['documents'] = true;
    http_response_code(204);
    exit;
}

$authenticated = $_SESSION['documents'] ?? false;
session_write_close();
if (!$authenticated) {
    http_response_code(401);
    exit;
}

$types = [
    'json' => 'application/json',
    'html' => 'text/html; charset=utf-8',
    'pdf' => 'application/pdf',
    'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
$file = $_GET['file'] ?? 'index.json';
if (!is_string($file) || !preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9._-]*\z/', $file)) {
    http_response_code(404);
    exit;
}
$type = $types[pathinfo($file, PATHINFO_EXTENSION)] ?? null;
$path = $directory . '/' . $file;
if (!$type || !is_file($path) || is_link($path)) {
    http_response_code(404);
    exit;
}
header('Content-Type: ' . $type);
if ($type === $types['html']) {
    // 保留工作表预览中的原件下载链接。
    $html = preg_replace('/href="([a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:xlsx|pdf|html))"/', 'href="?file=$1"', file_get_contents($path));
    header('Content-Length: ' . strlen($html));
    if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') {
        echo $html;
    }
    exit;
}
header('Content-Length: ' . filesize($path));
if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') {
    readfile($path);
}
