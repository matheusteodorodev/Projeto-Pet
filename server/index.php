<?php
$titulo = "Agendar";
include "servicos.php";

$grupos   = servicosPorCategoria($servicos, $categorias);
$ocupados = horariosOcupados(lerAgendamentos());
$vaga     = proximoDiaComVaga($ocupados);

include "topo.php";
?>

<section class="abertura">
    <div class="abertura__interno">
    <div class="abertura__texto">
        <h1>Marque o banho sem precisar ligar.</h1>
        <p>Banho, tosa, vacina e veterinário na mesma marcação, com o preço fechado antes de você confirmar.</p>
    </div>

    <?php if (count($vaga["livres"]) > 0): ?>
        <div class="vagas">
            <p class="vagas__titulo">Livre <?= htmlspecialchars(rotuloDoDia($vaga["data"])) ?></p>

            <div class="vagas__lista">
                <?php foreach (array_slice($vaga["livres"], 0, 6) as $hora): ?>
                    <button
                        type="button"
                        class="vaga"
                        data-data="<?= $vaga["data"] ?>"
                        data-hora="<?= $hora ?>">
                        <?= $hora ?>
                    </button>
                <?php endforeach; ?>
            </div>

            <p class="vagas__nota">Toque num horário para começar por ele.</p>
        </div>
    <?php else: ?>
        <div class="vagas">
            <p class="vagas__titulo">Agenda cheia por ora</p>
            <p class="vagas__nota">Escolha uma data mais à frente no formulário.</p>
        </div>
    <?php endif; ?>
    </div>
</section>

<div class="container">

<form action="agendar.php" method="POST" id="form-agendamento">
    <div class="montagem">

        <div class="montagem__principal">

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
                                        data-nome="<?= htmlspecialchars($s["nome"]) ?>"
                                        <?= isset($s["substitui"]) ? 'data-substitui="' . htmlspecialchars(implode(" ", $s["substitui"])) . '"' : '' ?>>

                                    <span class="servico__disco" aria-hidden="true"><?= $s["icone"] ?></span>

                                    <span class="servico__texto">
                                        <span class="servico__nome"><?= htmlspecialchars($s["nome"]) ?></span>
                                        <span class="servico__descricao"><?= htmlspecialchars($s["descricao"]) ?></span>
                                    </span>

                                    <span class="servico__valores">
                                        <strong class="servico__preco"><?= formatarPreco($s["preco"]) ?></strong>
                                        <span class="servico__duracao"><?= htmlspecialchars($s["duracao"]) ?></span>
                                    </span>

                                    <span class="servico__selo" aria-hidden="true"></span>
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
                        <input type="date" name="data" id="campo-data"
                               min="<?= date("Y-m-d") ?>"
                               value="<?= $vaga["data"] ?>" required>
                    </label>

                    <label class="campo">
                        <span class="campo__rotulo">Horário</span>
                        <select name="horario" id="campo-horario">
                            <?php foreach (horariosDoDia() as $hora): ?>
                                <option value="<?= $hora ?>"><?= $hora ?></option>
                            <?php endforeach; ?>
                        </select>
                        <span class="campo__dica" id="dica-horario"></span>
                    </label>

                    <label class="campo campo--largo">
                        <span class="campo__rotulo">Observações <span class="campo__opcional">(opcional)</span></span>
                        <textarea name="obs" rows="2" maxlength="300"
                                  placeholder="Tem medo de secador, prefere tosa na tesoura…"></textarea>
                    </label>
                </div>
            </section>
        </div>

        <aside class="painel">
            <div class="painel__corpo">
                <h2 class="painel__titulo">Seu agendamento</h2>

                <ul class="painel__itens" id="painel-itens"></ul>

                <p class="painel__vazio" id="painel-vazio">Nenhum serviço escolhido ainda.</p>
                <p class="painel__contagem" id="contagem">Nenhum serviço</p>

                <p class="painel__total">
                    <span>Total</span>
                    <strong id="total">R$ 0,00</strong>
                </p>

                <button type="submit" class="botao botao--destaque">Confirmar agendamento</button>

                <p id="aviso" class="aviso" role="status"></p>
                <p class="painel__nota">Sem pagamento agora. Você acerta na loja.</p>
            </div>
        </aside>

    </div>
</form>

</div>

<script id="ocupados" type="application/json"><?= json_encode($ocupados, JSON_UNESCAPED_UNICODE) ?></script>
<script src="../js/console.js"></script>

<?php include "rodape.php"; ?>
