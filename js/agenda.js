// Monta a agenda do dono da loja com o que está salvo no banco.
// Lê de /api/agendamentos, então mostra tudo que foi marcado no site,
// de qualquer navegador ou aparelho.

const alvo = document.querySelector("#agenda");
const resumo = document.querySelector("#resumo-agenda");

document.querySelector("#ano").textContent = new Date().getFullYear();

function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);

  if (classe) {
    elemento.className = classe;
  }

  if (texto !== undefined) {
    elemento.textContent = texto;
  }

  return elemento;
}

function montarAviso(titulo, explicacao, acao) {
  const caixa = criar("div", "caixa");
  caixa.append(criar("h2", null, titulo), criar("p", null, explicacao));

  if (acao) {
    const acoes = criar("p", "caixa__acoes");
    const botao = criar("a", "botao botao--destaque", acao.texto);
    botao.href = acao.href;
    acoes.append(botao);
    caixa.append(acoes);
  }

  return caixa;
}

function montarCabecalho() {
  const linha = document.createElement("tr");
  const colunas = [
    ["Horário", null],
    ["Pet", null],
    ["Tutor", null],
    ["Serviços", null],
    ["Total", "tabela__valor"],
  ];

  colunas.forEach(([texto, classe]) => {
    const celula = criar("th", classe, texto);
    celula.scope = "col";
    linha.append(celula);
  });

  const cabecalho = document.createElement("thead");
  cabecalho.append(linha);
  return cabecalho;
}

function montarLinha(agendamento) {
  const linha = document.createElement("tr");

  const pet = criar("td");
  const bicho = criar("span", null, agendamento.especie === "Gato" ? "🐱" : "🐶");
  bicho.setAttribute("aria-hidden", "true");
  pet.append(bicho, " " + agendamento.pet);

  const servicos = criar(
    "td",
    null,
    agendamento.servicos.map((s) => s.nome).join(", ")
  );

  if (agendamento.obs) {
    servicos.append(criar("span", "tabela__obs", agendamento.obs));
  }

  linha.append(
    criar("td", "tabela__hora", agendamento.horario),
    pet,
    criar("td", null, agendamento.tutor),
    servicos,
    criar("td", "tabela__valor", formatarPreco(agendamento.total))
  );

  return linha;
}

function montarDia(data, agendamentos) {
  const secao = criar("section", "dia");
  const titulo = criar("h2", "dia__titulo", dataPorExtenso(data));

  if (data === hoje()) {
    titulo.append(criar("span", "dia__hoje", "hoje"));
  }

  const tabela = criar("table", "tabela");
  const corpo = document.createElement("tbody");

  agendamentos.forEach((a) => corpo.append(montarLinha(a)));
  tabela.append(montarCabecalho(), corpo);
  secao.append(titulo, tabela);

  return secao;
}

function montarAgenda(lista) {
  // Do próximo para o último.
  lista.sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario));

  const faturamento = lista.reduce((soma, a) => soma + a.total, 0);
  const deHoje = lista.filter((a) => a.data === hoje()).length;

  let texto =
    `${lista.length} agendamento${lista.length === 1 ? "" : "s"}, ` +
    `${formatarPreco(faturamento)} previsto`;

  if (deHoje > 0) {
    texto += `, ${deHoje} ${deHoje === 1 ? "é" : "são"} para hoje`;
  }

  resumo.textContent = texto + ".";

  // Agrupa por dia, que é como o dono da loja olha a agenda.
  const porDia = {};
  lista.forEach((a) => (porDia[a.data] = porDia[a.data] || []).push(a));

  Object.keys(porDia).forEach((data) =>
    alvo.append(montarDia(data, porDia[data]))
  );
}

async function iniciar() {
  resumo.textContent = "Carregando…";

  let lista;

  try {
    lista = await lerAgendamentos();
  } catch (erro) {
    if (erro.precisaEntrar) {
      window.location.href = "entrar.html";
      return;
    }

    resumo.textContent = "";
    alvo.append(
      montarAviso(
        "Não deu para carregar a agenda",
        "A conexão com a loja falhou. Atualize a página para tentar de novo."
      )
    );
    return;
  }

  if (lista.length === 0) {
    resumo.textContent = "";
    alvo.append(
      montarAviso(
        "A agenda está livre",
        "Assim que o primeiro agendamento for feito, ele aparece aqui com o horário, os serviços e o valor.",
        { texto: "Fazer o primeiro agendamento", href: "index.html" }
      )
    );
    return;
  }

  montarAgenda(lista);
}

document.querySelector("#sair").addEventListener("click", async function () {
  await fetch("/api/sair", { method: "POST" }).catch(() => {});
  window.location.href = "entrar.html";
});

iniciar();
