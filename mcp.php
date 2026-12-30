<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$origin = $_SERVER['HTTP_ORIGIN'] ?? null;
if ($origin !== null && $origin !== 'https://essenes.com.br') {
    http_response_code(403);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit;
}

function reply($id, array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id] + $payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function rpcError($id, int $code, string $message, int $status = 200): void
{
    reply($id, ['error' => ['code' => $code, 'message' => $message]], $status);
}

$versions = ['2025-11-25', '2025-06-18', '2025-03-26'];
$version = $_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? null;
if ($version !== null && !in_array($version, $versions, true)) {
    rpcError(null, -32600, 'Unsupported MCP protocol version', 400);
}
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
    rpcError(null, -32600, 'Content-Type must be application/json', 415);
}

$body = file_get_contents('php://input', false, null, 0, 16385);
if ($body === false || strlen($body) > 16384) {
    rpcError(null, -32600, 'Request body exceeds the size limit', 413);
}
$request = json_decode($body, false, 32);
if (json_last_error() !== JSON_ERROR_NONE) {
    rpcError(null, -32700, 'Parse error', 400);
}
$id = $request->id ?? null;
if (!is_object($request) || ($request->jsonrpc ?? null) !== '2.0'
    || !is_string($request->method ?? null)
    || (property_exists($request, 'id') && !is_string($id) && !is_int($id))
    || (property_exists($request, 'params') && !is_object($request->params))) {
    rpcError(null, -32600, 'Invalid Request', 400);
}
if (!property_exists($request, 'id')) {
    http_response_code(202);
    exit;
}

$catalog = json_decode(file_get_contents(__DIR__ . '/assets/essenes-informacoes.json'));
switch ($request->method) {
    case 'initialize':
        $preferred = $request->params->protocolVersion ?? null;
        reply($id, ['result' => [
            'protocolVersion' => in_array($preferred, $versions, true) ? $preferred : $versions[0],
            'serverInfo' => ['name' => 'essenes', 'version' => '1.0.0'],
            'capabilities' => ['tools' => ['listChanged' => false]],
        ]]);
    case 'ping':
        reply($id, ['result' => new stdClass()]);
    case 'tools/list':
        reply($id, ['result' => ['tools' => [$catalog->tool]]]);
    case 'tools/call':
        if (($request->params->name ?? null) !== $catalog->tool->name) {
            rpcError($id, -32602, 'Unknown tool');
        }
        $args = $request->params->arguments ?? null;
        $topic = $args->assunto ?? null;
        if (!is_object($args) || count(get_object_vars($args)) !== 1 ||
            !is_string($topic) || !isset($catalog->info->$topic)) {
            rpcError($id, -32602, 'Escolha atendimento, ferramentas ou contato.');
        }
        reply($id, ['result' => ['content' => [['type' => 'text', 'text' => $catalog->info->$topic]]]]);
    default:
        rpcError($id, -32601, 'Method not found');
}
