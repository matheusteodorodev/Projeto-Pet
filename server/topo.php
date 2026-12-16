<?php
// Cabeçalho comum às três páginas. Espera a variável $titulo definida antes do include.
$paginaAtual = basename($_SERVER["PHP_SELF"]);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($titulo ?? "Pet Shop") ?> &middot; Pet Shop Amigo Fiel</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../styles/index.css">
</head>
<body>
    <a class="pular" href="#conteudo">Pular para o conteúdo</a>

    <header class="topo">
        <div class="topo__interno">
            <a class="marca" href="index.php">
                <span class="marca__pata" aria-hidden="true">🐾</span>
                <span class="marca__nome">Amigo Fiel</span>
                <span class="marca__tipo">pet shop e clínica</span>
            </a>

            <nav class="menu" aria-label="Seções do site">
                <a href="index.php"<?= $paginaAtual == "index.php" ? ' aria-current="page"' : '' ?>>Agendar</a>
                <a href="agendamentos.php"<?= $paginaAtual == "agendamentos.php" ? ' aria-current="page"' : '' ?>>Agendamentos</a>
            </nav>
        </div>
    </header>

    <main class="container" id="conteudo">
