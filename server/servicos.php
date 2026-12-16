<?php
// Catálogo do pet shop. É a única fonte de preços do sistema:
// index.php monta os cards com ela, agendar.php recalcula o total
// e agendamentos.php formata os valores da tabela.

$servicos = [
    "banho" => [
        "nome"      => "Banho",
        "categoria" => "estetica",
        "icone"     => "🛁",
        "preco"     => 50.00,
        "descricao" => "Shampoo neutro, secagem e perfume.",
        "duracao"   => "1h",
    ],
    "tosa" => [
        "nome"      => "Tosa",
        "categoria" => "estetica",
        "icone"     => "✂️",
        "preco"     => 45.00,
        "descricao" => "Higiênica ou na tesoura, do jeito que você pedir.",
        "duracao"   => "1h",
    ],
    "banho_tosa" => [
        "nome"      => "Banho e tosa",
        "categoria" => "estetica",
        "icone"     => "🐩",
        "preco"     => 85.00,
        "descricao" => "Os dois no mesmo dia, com preço de combo.",
        "duracao"   => "2h",
        "substitui" => ["banho", "tosa"],
    ],
    "veterinario" => [
        "nome"      => "Consulta veterinária",
        "categoria" => "saude",
        "icone"     => "🩺",
        "preco"     => 120.00,
        "descricao" => "Avaliação geral com o veterinário da casa.",
        "duracao"   => "40min",
    ],
    "vacina" => [
        "nome"      => "Vacina V10",
        "categoria" => "saude",
        "icone"     => "💉",
        "preco"     => 90.00,
        "descricao" => "Proteção contra as principais doenças caninas.",
        "duracao"   => "15min",
    ],
    "racao" => [
        "nome"      => "Ração premium 3 kg",
        "categoria" => "alimentacao",
        "icone"     => "🦴",
        "preco"     => 70.00,
        "descricao" => "Balanceada para cães e gatos adultos.",
        "duracao"   => "leva na hora",
    ],
];

// Nome e ordem de exibição de cada categoria.
$categorias = [
    "estetica"    => "Banho e tosa",
    "saude"       => "Saúde",
    "alimentacao" => "Para levar",
];

// 85 -> "R$ 85,00"
function formatarPreco($valor)
{
    return "R$ " . number_format($valor, 2, ",", ".");
}

// Agrupa o catálogo por categoria, respeitando a ordem de $categorias.
function servicosPorCategoria(array $servicos, array $categorias)
{
    $grupos = array_fill_keys(array_keys($categorias), []);

    foreach ($servicos as $codigo => $servico) {
        $grupos[$servico["categoria"]][$codigo] = $servico;
    }

    return array_filter($grupos);
}

// Caminho do arquivo de dados. __DIR__ é a pasta deste arquivo (server/),
// então o caminho funciona mesmo quando o PHP roda de outro diretório.
function arquivoAgendamentos()
{
    return __DIR__ . "/../db/agendamentos.json";
}

// Lê a lista salva. Devolve [] enquanto ninguém agendou.
function lerAgendamentos()
{
    $arquivo = arquivoAgendamentos();

    if (!file_exists($arquivo)) {
        return [];
    }

    $lista = json_decode(file_get_contents($arquivo), true);

    return is_array($lista) ? $lista : [];
}

// Grava a lista inteira de volta no arquivo, criando a pasta se faltar.
function salvarAgendamentos(array $lista)
{
    $arquivo = arquivoAgendamentos();
    $pasta   = dirname($arquivo);

    if (!is_dir($pasta)) {
        mkdir($pasta, 0777, true);
    }

    return file_put_contents(
        $arquivo,
        json_encode($lista, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
    ) !== false;
}

// "2026-12-18" -> "sexta-feira, 18 de dezembro". setlocale não é confiável
// em todo servidor, então os nomes ficam escritos aqui.
function dataPorExtenso($data)
{
    $dias = ["domingo", "segunda-feira", "terça-feira", "quarta-feira",
             "quinta-feira", "sexta-feira", "sábado"];

    $meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
              "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

    $tempo = strtotime($data);

    return $dias[(int) date("w", $tempo)]
        . ", " . (int) date("j", $tempo)
        . " de " . $meses[(int) date("n", $tempo) - 1];
}

// A loja atende de hora em hora, das 8h às 17h, um pet por vez.
function horariosDoDia()
{
    $horarios = [];

    for ($h = 8; $h <= 17; $h++) {
        $horarios[] = sprintf("%02d:00", $h);
    }

    return $horarios;
}

// ["2026-12-18" => ["14:00", "16:00"], ...] a partir da lista salva.
function horariosOcupados(array $lista)
{
    $ocupados = [];

    foreach ($lista as $a) {
        $ocupados[$a["data"]][] = $a["horario"];
    }

    return $ocupados;
}

// Horários ainda livres num dia. Hoje, só conta o que ainda não passou.
function horariosLivres($data, array $ocupados)
{
    $tomados = $ocupados[$data] ?? [];
    $agora   = $data == date("Y-m-d") ? (int) date("H") : -1;

    return array_values(array_filter(
        horariosDoDia(),
        function ($hora) use ($tomados, $agora) {
            return !in_array($hora, $tomados) && (int) substr($hora, 0, 2) > $agora;
        }
    ));
}

// Primeiro dia, a partir de hoje, que ainda tem vaga.
// Devolve ["data" => "2026-12-16", "livres" => ["09:00", ...]].
function proximoDiaComVaga(array $ocupados, $diasAFrente = 30)
{
    for ($i = 0; $i <= $diasAFrente; $i++) {
        $data   = date("Y-m-d", strtotime("+{$i} day"));
        $livres = horariosLivres($data, $ocupados);

        if (count($livres) > 0) {
            return ["data" => $data, "livres" => $livres];
        }
    }

    return ["data" => date("Y-m-d"), "livres" => []];
}

// "hoje", "amanhã" ou "sexta-feira, 18 de dezembro"
function rotuloDoDia($data)
{
    if ($data == date("Y-m-d")) {
        return "hoje";
    }

    if ($data == date("Y-m-d", strtotime("+1 day"))) {
        return "amanhã";
    }

    return dataPorExtenso($data);
}
