<?php
$pdo = new PDO('sqlite:' . __DIR__ . '/database.sqlite');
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
$items = [
  ['r_1','Introduction à HTML & CSS','https://developer.mozilla.org/fr/docs/Learn/Getting_started_with_the_web/HTML_basics','article','Développement Web','Les bases de la structure HTML et du style CSS.','2025-01-10T10:00:00Z',3],
  ['r_2','Cours Vidéo: JavaScript ES6','https://www.youtube.com/','video','Programmation','Introduction moderne à JS avec exemples.','2025-02-03T15:00:00Z',5],
  ['r_3','Guide PDF: jQuery pour débutants','https://jquery.com/','pdf','Développement Web','Sélecteurs, événements, manipulations DOM.','2025-03-22T12:30:00Z',1],
  ['r_4','Exemples de code: AJAX + JSON','https://example.com/demo-ajax','code','Programmation','Appels AJAX et traitement JSON côté client.','2025-04-01T09:00:00Z',0]
];
$stmt = $pdo->prepare('REPLACE INTO resources (id,title,url,type,category,description,created_at,clicks) VALUES (?,?,?,?,?,?,?,?)');
foreach ($items as $it) { $stmt->execute($it); }
echo "OK
";
