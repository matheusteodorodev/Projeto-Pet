<?php
$titulo = "Agendamentos";
include "servicos.php";

$lista = lerAgendamentos();

// Ordena por data e hora: a agenda precisa ser lida do próximo para o último.
usort($lista, function ($a, $b) {
    return ($a["data"] . $a["horario"]) <=> ($b["data"] . $b["horario"]);
});

// Agrupa por dia, que é como o dono da loja olha a agenda.
$porDia = [];
foreach ($lista as $a) {
    $porDia[$a["data"]][] = $a;
}

$faturamento = array_sum(array_column($lista, "total"));
$hoje        = date("Y-m-d");
$deHoje      = count($porDia[$hoje] ?? []);

include "topo.php";
?>

<section class="abertura abertura--lista">
    <div class="abertura__interno">
        <h1>Agenda</h1>

    <?php if (count($lista) > 0): ?>
        <p>
            <?= count($lista) ?> agendamento<?= count($lista) == 1 ? "" : "s" ?>,
            <?= formatarPreco($faturamento) ?> previsto<?php if ($deHoje > 0): ?>,
            <?= $deHoje ?> <?= $deHoje == 1 ? "é" : "são" ?> para hoje<?php endif; ?>.
        </p>
        <?php endif; ?>
    </div>
</section>

<div class="container">

<?php if (count($lista) == 0): ?>

    <div class="caixa caixa--vazia">
        <h2>A agenda está livre</h2>
        <p>Assim que o primeiro agendamento for feito, ele aparece aqui com o horário, os serviços e o valor.</p>
        <p class="caixa__acoes">
            <a class="botao botao--destaque" href="index.php">Fazer o primeiro agendamento</a>
        </p>
    </div>

<?php else: ?>

    <?php foreach ($porDia as $dia => $agendamentos): ?>
        <section class="dia">
            <h2 class="dia__titulo">
                <?= htmlspecialchars(dataPorExtenso($dia)) ?>
                <?php if ($dia == $hoje): ?>
                    <span class="dia__hoje">hoje</span>
                <?php endif; ?>
            </h2>

            <table class="tabela">
                <thead>
                    <tr>
                        <th scope="col">Horário</th>
                        <th scope="col">Pet</th>
                        <th scope="col">Tutor</th>
                        <th scope="col">Serviços</th>
                        <th scope="col" class="tabela__valor">Total</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($agendamentos as $a): ?>
                        <tr>
                            <td class="tabela__hora"><?= htmlspecialchars($a["horario"]) ?></td>
                            <td>
                                <span aria-hidden="true"><?= $a["especie"] == "Gato" ? "🐱" : "🐶" ?></span>
                                <?= htmlspecialchars($a["pet"]) ?>
                            </td>
                            <td><?= htmlspecialchars($a["tutor"]) ?></td>
                            <td>
                                <?= htmlspecialchars(implode(", ", $a["servicos"])) ?>
                                <?php if (!empty($a["obs"])): ?>
                                    <span class="tabela__obs"><?= htmlspecialchars($a["obs"]) ?></span>
                                <?php endif; ?>
                            </td>
                            <td class="tabela__valor"><?= formatarPreco($a["total"]) ?></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </section>
    <?php endforeach; ?>

<?php endif; ?>

</div>

<?php include "rodape.php"; ?>
