<?php
$titulo = "Confirmação";
include "servicos.php";

// 1. Recebe o que o formulário enviou por POST.
//    ?? "" evita erro de variável indefinida se alguém abrir a página direto.
$tutor      = trim($_POST["tutor"] ?? "");
$pet        = trim($_POST["pet"] ?? "");
$especie    = ($_POST["especie"] ?? "") == "Gato" ? "Gato" : "Cachorro";
$data       = trim($_POST["data"] ?? "");
$horario    = trim($_POST["horario"] ?? "");
$obs        = trim($_POST["obs"] ?? "");
$escolhidos = array_filter((array) ($_POST["servicos"] ?? []), "is_string");

// 2. Descarta o que o combo já inclui: quem marcou "Banho e tosa"
//    não paga banho e tosa separados.
foreach ($escolhidos as $codigo) {
    foreach ($servicos[$codigo]["substitui"] ?? [] as $incluido) {
        $escolhidos = array_diff($escolhidos, [$incluido]);
    }
}

// 3. Monta o pedido a partir do catálogo do servidor, nunca do data-preco
//    que veio do navegador. isset() ignora código inventado no HTML.
$total = 0;
$nomes = [];

foreach ($escolhidos as $codigo) {
    if (isset($servicos[$codigo])) {
        $total  += $servicos[$codigo]["preco"];
        $nomes[] = $servicos[$codigo]["nome"];
    }
}

// 4. Valida. O navegador já conferiu, mas pode ser desligado:
//    a checagem do servidor é a única garantia.
$erros = [];
$hoje  = date("Y-m-d");
$lista = lerAgendamentos();

if ($tutor == "") {
    $erros[] = "Informe o seu nome.";
}

if ($pet == "") {
    $erros[] = "Informe o nome do pet.";
}

if (count($nomes) == 0) {
    $erros[] = "Escolha pelo menos um serviço.";
}

if ($data == "" || !strtotime($data)) {
    $erros[] = "Escolha uma data.";
} elseif ($data < $hoje) {
    $erros[] = "A data já passou. Escolha hoje ou um dia depois.";
}

if (!preg_match('/^(0[8-9]|1[0-7]):00$/', $horario)) {
    $erros[] = "Escolha um horário entre 08:00 e 17:00.";
}

// Dois pets no mesmo horário não cabem: a agenda tem um atendimento por vez.
if (count($erros) == 0) {
    foreach ($lista as $a) {
        if ($a["data"] == $data && $a["horario"] == $horario) {
            $erros[] = "O horário das {$horario} do dia "
                . date("d/m", strtotime($data))
                . " já está ocupado. Escolha outro.";
            break;
        }
    }
}

// 5. Sem erros: grava o agendamento no fim da lista e salva o arquivo inteiro.
if (count($erros) == 0) {
    $lista[] = [
        "tutor"    => $tutor,
        "pet"      => $pet,
        "especie"  => $especie,
        "data"     => $data,
        "horario"  => $horario,
        "servicos" => $nomes,
        "obs"      => $obs,
        "total"    => $total,
        "criado"   => date("Y-m-d H:i:s"),
    ];

    if (!salvarAgendamentos($lista)) {
        $erros[] = "Não foi possível salvar o agendamento. Tente de novo.";
    }
}

// A lógica terminou; agora sim começa o HTML.
include "topo.php";
?>

<div class="container container--estreito">

<?php if (count($erros) > 0): ?>

    <div class="caixa caixa--erro">
        <h1>Faltou resolver isto</h1>

        <ul class="caixa__erros">
            <?php foreach ($erros as $erro): ?>
                <li><?= htmlspecialchars($erro) ?></li>
            <?php endforeach; ?>
        </ul>

        <p class="caixa__acoes">
            <a class="botao" href="index.php">Voltar ao formulário</a>
        </p>
    </div>

<?php else: ?>

    <div class="caixa caixa--comprovante">
        <p class="comprovante__selo">Agendamento confirmado</p>

        <h1><?= htmlspecialchars($pet) ?>, <?= date("d/m", strtotime($data)) ?> às <?= htmlspecialchars($horario) ?></h1>

        <p class="comprovante__linha">
            <?= htmlspecialchars($especie) ?> &middot; tutor
            <?= htmlspecialchars($tutor) ?> &middot;
            <?= htmlspecialchars(dataPorExtenso($data)) ?>
        </p>

        <ul class="comprovante__itens">
            <?php foreach ($escolhidos as $codigo): ?>
                <?php if (isset($servicos[$codigo])): ?>
                    <li>
                        <span><?= htmlspecialchars($servicos[$codigo]["nome"]) ?></span>
                        <span><?= formatarPreco($servicos[$codigo]["preco"]) ?></span>
                    </li>
                <?php endif; ?>
            <?php endforeach; ?>
        </ul>

        <p class="comprovante__total">
            <span>Total</span>
            <strong><?= formatarPreco($total) ?></strong>
        </p>

        <?php if ($obs != ""): ?>
            <p class="comprovante__obs"><?= htmlspecialchars($obs) ?></p>
        <?php endif; ?>

        <p class="comprovante__aviso">Leve o pet com 10 minutos de folga. Se precisar desmarcar, é só ligar.</p>

        <p class="caixa__acoes">
            <a class="botao botao--destaque" href="agendamentos.php">Ver agendamentos</a>
            <a class="botao" href="index.php">Agendar outro</a>
        </p>
    </div>

<?php endif; ?>

</div>

<?php include "rodape.php"; ?>
