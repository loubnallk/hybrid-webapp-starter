<?php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

$action = $_GET['action'] ?? 'list';
$dbFile = __DIR__ . '/database.sqlite';

function json_response($arr) {
  echo json_encode($arr, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function db() {
  global $dbFile;
  $pdo = new PDO('sqlite:' . $dbFile);
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $pdo->exec('CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT,
    category TEXT,
    description TEXT,
    created_at TEXT,
    clicks INTEGER DEFAULT 0
  )');
  return $pdo;
}

try {
  $pdo = db();

  if ($action === 'list') {
    $stmt = $pdo->query('SELECT * FROM resources ORDER BY datetime(created_at) DESC');
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    json_response(['ok' => true, 'data' => $rows]);
  }

  if ($action === 'save') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    if (!$input || !isset($input['id'], $input['title'], $input['url'])) {
      json_response(['ok' => false, 'error' => 'Champs requis manquants']);
    }
    $stmt = $pdo->prepare('REPLACE INTO resources (id, title, url, type, category, description, created_at, clicks) 
                           VALUES (:id, :title, :url, :type, :category, :description, :created_at, COALESCE(:clicks,0))');
    $stmt->execute([
      ':id' => $input['id'],
      ':title' => $input['title'],
      ':url' => $input['url'],
      ':type' => $input['type'] ?? null,
      ':category' => $input['category'] ?? null,
      ':description' => $input['description'] ?? null,
      ':created_at' => $input['created_at'] ?? date('c'),
      ':clicks' => $input['clicks'] ?? 0
    ]);
    json_response(['ok' => true, 'id' => $input['id']]);
  }

  if ($action === 'click') {
    $id = $_GET['id'] ?? '';
    if (!$id) json_response(['ok' => false, 'error' => 'ID manquant']);
    $stmt = $pdo->prepare('UPDATE resources SET clicks = COALESCE(clicks,0) + 1 WHERE id = :id');
    $stmt->execute([':id' => $id]);
    json_response(['ok' => true]);
  }

  if ($action === 'delete') {
    $id = $_GET['id'] ?? '';
    if (!$id) json_response(['ok' => false, 'error' => 'ID manquant']);
    $stmt = $pdo->prepare('DELETE FROM resources WHERE id = :id');
    $stmt->execute([':id' => $id]);
    json_response(['ok' => true]);
  }

  json_response(['ok' => false, 'error' => 'Action inconnue']);
} catch (Throwable $e) {
  http_response_code(500);
  json_response(['ok' => false, 'error' => $e->getMessage()]);
}
