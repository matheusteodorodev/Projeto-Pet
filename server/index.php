<?php
$titulo = "Agendar";
include "servicos.php";

$grupos = servicosPorCategoria($servicos, $categorias);

include "topo.php";
?>

<section class="abertura">
    <h1>Banho, tosa e consulta no mesmo agendamento.</h1>
    <p>Marque os serviços, diga quem é o pet e escolha o horário. A confirmação sai na hora.</p>
</section>

<form action="agendar.php" method="POST" id="form-agendamento">

    <section class="etapa">
        <h2><span class="etapa__numero">1</span> Escolha os serviços</h2>

        <?php foreach ($grupos as $chave => $servicosDoGrupo): ?>
            <div class="grupo">
                <h3 class="grupo__titulo"><?= htmlspecialchars($categorias[$chave]) ?></h3>

                <div class="grade">
                    <?php foreach ($servicosDoGrupo as $codigo => $s): ?>
                        <label class="servico">
                            <input
                                type="checkbox"
                                class="servico__caixa"
                                name="servicos[]"
                                value="<?= htmlspecialchars($codigo) ?>"
                                data-preco="<?= $s["preco"] ?>"
                                <?= isset($s["substitui"]) ? 'data-substitui="' . htmlspecialchars(implode(" ", $s["substitui"])) . '"' : '' ?>>

                            <span class="servico__selo" aria-hidden="true"></span>
                            <span class="servico__icone" aria-hidden="true"><?= $s["icone"] ?></span>

                            <span class="servico__nome"><?= htmlspecialchars($s["nome"]) ?></span>
                            <span class="servico__descricao"><?= htmlspecialchars($s["descricao"]) ?></span>

                            <span class="servico__base">
                                <strong class="servico__preco"><?= formatarPreco($s["preco"]) ?></strong>
                                <span class="servico__duracao"><?= htmlspecialchars($s["duracao"]) ?></span>
                            </span>
                        </label>
                    <?php endforeach; ?>
                </div>
            </div>
        <?php endforeach; ?>
    </section>

    <section class="etapa">
        <h2><span class="etapa__numero">2</span> Dados do pet</h2>

        <div class="campos">
            <label class="campo">
                <span class="campo__rotulo">Seu nome</span>
                <input type="text" name="tutor" placeholder="Maria Silva" required>
            </label>

            <label class="campo">
                <span class="campo__rotulo">Nome do pet</span>
                <input type="text" name="pet" placeholder="Thor" required>
            </label>

            <label class="campo">
                <span class="campo__rotulo">Espécie</span>
                <select name="especie">
                    <option value="Cachorro">Cachorro</option>
                    <option value="Gato">Gato</option>
                </select>
            </label>

            <label class="campo">
                <span class="campo__rotulo">Data</span>
                <input type="date" name="data" min="<?= date("Y-m-d") ?>" required>
            </label>

            <label class="campo">
                <span class="campo__rotulo">Horário</span>
                <select name="horario">
                    <?php for ($h = 8; $h <= 17; $h++): ?>
                        <option><?= sprintf("%02d:00", $h) ?></option>
                    <?php endfor; ?>
                </select>
            </label>

            <label class="campo campo--largo">
                <span class="campo__rotulo">Observações <span class="campo__opcional">(opcional)</span></span>
                <textarea name="obs" rows="2" maxlength="300" placeholder="Ele tem medo de secador, prefere tosa na tesoura…"></textarea>
            </label>
        </div>
    </section>

    <p id="aviso" class="aviso" role="status"></p>

    <div class="resumo">
        <div class="resumo__interno">
            <p class="resumo__contagem" id="contagem">Nenhum serviço escolhido</p>
            <p class="resumo__total">Total <strong id="total">R$ 0,00</strong></p>
            <button type="submit" class="botao botao--destaque">Confirmar agendamento</button>
        </div>
    </div>
</form>

<script src="../js/console.js"></script>

<?php include "rodape.php"; ?>
