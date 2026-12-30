<?php
// A URL canônica negocia apenas pedidos explícitos de Markdown.
header('Vary: Accept', false);
header('Cache-Control: no-store');
header('Link: </inicio.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"');

$quality = ['text/html' => null, 'text/markdown' => null];
foreach (explode(',', $_SERVER['HTTP_ACCEPT'] ?? '') as $range) {
    $parts = array_map('trim', explode(';', strtolower($range)));
    $type = array_shift($parts);
    if (!array_key_exists($type, $quality)) {
        continue;
    }
    $weight = 1.0;
    foreach ($parts as $parameter) {
        if (preg_match('/^q\s*=\s*(.+)$/', $parameter, $match)) {
            $weight = preg_match('/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/', $match[1])
                ? (float) $match[1] : 0.0;
            break;
        }
    }
    $quality[$type] = max($quality[$type] ?? 0.0, $weight);
}

$markdown = ($quality['text/markdown'] ?? 0.0) > 0.0
    && $quality['text/markdown'] >= ($quality['text/html'] ?? 0.0);
header('Content-Type: ' . ($markdown ? 'text/markdown' : 'text/html') . '; charset=utf-8');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'HEAD') {
    readfile(__DIR__ . ($markdown ? '/inicio.md' : '/index.html'));
}
