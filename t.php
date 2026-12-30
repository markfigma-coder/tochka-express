<?php
/* Свой счётчик express и tochka: одна строка на событие. IP, cookie и идентификаторы не пишем. Файл лежит вне www. */
http_response_code(204);
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') exit;
$e = (string)($_POST['e'] ?? '');
$ok = ['view','price_seen','price_click','buy_eco','buy_biz','buy_vip','buy_premium','paid_eco','paid_biz','paid_vip','paid_premium','pay_click','bot_free','ask_mark','case_open'];
if (!in_array($e, $ok, true)) exit;
if (preg_match('/bot|crawl|spider|headless|preview|monitor|curl|python/i', (string)($_SERVER['HTTP_USER_AGENT'] ?? 'bot'))) exit;
$o = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if ($o !== '' && !preg_match('~^https://(express|tochka)\.southdev\.ru$~', $o)) exit;
$clean = fn($v, $n) => ltrim(substr(preg_replace('~[^a-z0-9/._-]~i', '', (string)$v), 0, $n), '-');
$dir = dirname(__DIR__, 2) . '/stat-data';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$f = $dir . (strpos((string)($_SERVER['HTTP_HOST'] ?? ''), 'tochka.') === 0 ? '/tochka-' : '/express-') . gmdate('Y-m') . '.csv';
if (is_file($f) && filesize($f) > 20000000) exit;
$row = [(new DateTime('now', new DateTimeZone('Europe/Moscow')))->format('Y-m-d H:i:s'), $e, $clean($_POST['p'] ?? '', 80), $clean($_POST['s'] ?? '', 60), ($_POST['n'] ?? '') === '1' ? 1 : 0, ($_POST['m'] ?? '') === '1' ? 1 : 0];
@file_put_contents($f, implode(',', $row) . "\n", FILE_APPEND | LOCK_EX);
