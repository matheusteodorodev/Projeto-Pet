// Comportamento da página de agendar na versão estática.
// Faz o papel que o agendar.php faz no servidor: valida, calcula e grava.

const caixas = document.querySelectorAll(".servico__caixa");
const formulario = document.querySelector("#form-agendamento");
const painelItens = document.querySelector("#painel-itens");
const painelVazio = document.querySelector("#painel-vazio");
const contagem = document.querySelector("#contagem");
const totalNaTela = document.querySelector("#total");
const aviso = document.querySelector("#aviso");
const campoData = document.querySelector("#campo-data");
const campoHorario = document.querySelector("#campo-horario");
const dicaHorario = document.querySelector("#dica-horario");
const confirmacao = document.querySelector("#confirmacao");

let ocupados = horariosOcupados(lerAgendamentos());

document.querySelector("#ano").textContent = new Date().getFullYear();

// ===== Resumo do pedido =====

function marcadas() {
  return Array.from(caixas).filter((caixa) => caixa.checked);
}

function atualizarResumo() {
  const escolhidas = marcadas();
  let total = 0;

  painelItens.textContent = "";

  escolhidas.forEach((caixa) => {
    const preco = Number(caixa.dataset.preco);
    total += preco;

    const item = document.createElement("li");
    const nome = document.createElement("span");
    const valor = document.createElement("span");

    nome.textContent = caixa.dataset.nome;
    valor.textContent = formatarPreco(preco);

    item.append(nome, valor);
    painelItens.append(item);
  });

  totalNaTela.textContent = formatarPreco(total);
  painelVazio.hidden = escolhidas.length > 0;

  if (escolhidas.length === 0) {
    contagem.textContent = "Nenhum serviço";
  } else if (escolhidas.length === 1) {
    contagem.textContent = "1 serviço";
  } else {
    contagem.textContent = escolhidas.length + " serviços";
  }

  if (escolhidas.length > 0) {
    aviso.textContent = "";
  }
}

// "Banho e tosa" já inclui os dois: marcar o combo desmarca os avulsos,
// e marcar um avulso desmarca o combo.
function resolverCombos(mudou) {
  if (!mudou.checked) {
    return;
  }

  const incluidos = (mudou.dataset.substitui || "").split(" ").filter(Boolean);

  caixas.forEach((caixa) => {
    if (caixa === mudou) {
      return;
    }

    const comboDaOutra = (caixa.dataset.substitui || "").split(" ");

    if (incluidos.includes(caixa.value) || comboDaOutra.includes(mudou.value)) {
      caixa.checked = false;
    }
  });
}

caixas.forEach((caixa) => {
  caixa.addEventListener("change", function () {
    resolverCombos(caixa);
    atualizarResumo();
  });
});

// ===== Data e horários =====

function montarHorarios() {
  campoHorario.textContent = "";

  horariosDoDia().forEach((hora) => {
    const opcao = document.createElement("option");
    opcao.value = hora;
    opcao.textContent = hora;
    campoHorario.append(opcao);
  });
}

// Bloqueia no select o que já está marcado na data escolhida,
// para o cliente não descobrir o choque só depois de confirmar.
function atualizarHorarios() {
  const data = campoData.value;
  const tomados = ocupados[data] || [];
  const horaAgora = new Date().getHours();
  let livres = 0;

  Array.from(campoHorario.options).forEach((opcao) => {
    const passou = data === hoje() && Number(opcao.value.slice(0, 2)) <= horaAgora;
    const tomado = tomados.includes(opcao.value);

    opcao.disabled = passou || tomado;
    opcao.textContent = tomado ? opcao.value + " — ocupado" : opcao.value;

    if (!opcao.disabled) {
      livres++;
    }
  });

  if (campoHorario.selectedOptions[0] && campoHorario.selectedOptions[0].disabled) {
    const proximo = Array.from(campoHorario.options).find((o) => !o.disabled);
    if (proximo) {
      campoHorario.value = proximo.value;
    }
  }

  if (livres === 0) {
    dicaHorario.textContent = "Nenhum horário livre neste dia.";
  } else if (tomados.length > 0) {
    dicaHorario.textContent = livres + " de 10 horários livres.";
  } else {
    dicaHorario.textContent = "";
  }
}

// ===== Horários livres no topo =====

function montarVagas() {
  const lista = document.querySelector("#vagas-lista");
  const titulo = document.querySelector("#vagas-titulo");
  const nota = document.querySelector("#vagas-nota");
  const vaga = proximoDiaComVaga(ocupados);

  lista.textContent = "";

  if (vaga.livres.length === 0) {
    titulo.textContent = "Agenda cheia por ora";
    nota.textContent = "Escolha uma data mais à frente no formulário.";
    return;
  }

  titulo.textContent = "Livre " + rotuloDoDia(vaga.data);
  nota.textContent = "Toque num horário para começar por ele.";

  vaga.livres.slice(0, 6).forEach((hora) => {
    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "vaga";
    botao.textContent = hora;

    botao.addEventListener("click", function () {
      campoData.value = vaga.data;
      atualizarHorarios();
      campoHorario.value = hora;

      lista.querySelectorAll(".vaga").forEach((outro) => {
        outro.classList.toggle("vaga--ativa", outro === botao);
      });

      campoData.closest(".campos").scrollIntoView({ block: "center" });
    });

    lista.append(botao);
  });

  campoData.value = vaga.data;
}

// ===== Confirmação =====

function montarComprovante(agendamento) {
  const caixa = document.createElement("div");
  caixa.className = "caixa caixa--comprovante";

  const selo = document.createElement("p");
  selo.className = "comprovante__selo";
  selo.textContent = "Agendamento confirmado";

  const titulo = document.createElement("h1");
  titulo.textContent = `${agendamento.pet}, ${diaEMes(agendamento.data)} às ${agendamento.horario}`;

  const linha = document.createElement("p");
  linha.className = "comprovante__linha";
  linha.textContent = `${agendamento.especie} · tutor ${agendamento.tutor} · ${dataPorExtenso(agendamento.data)}`;

  const itens = document.createElement("ul");
  itens.className = "comprovante__itens";

  agendamento.servicos.forEach((servico) => {
    const item = document.createElement("li");
    const nome = document.createElement("span");
    const valor = document.createElement("span");

    nome.textContent = servico.nome;
    valor.textContent = formatarPreco(servico.preco);

    item.append(nome, valor);
    itens.append(item);
  });

  const total = document.createElement("p");
  total.className = "comprovante__total";
  const rotulo = document.createElement("span");
  rotulo.textContent = "Total";
  const valorTotal = document.createElement("strong");
  valorTotal.textContent = formatarPreco(agendamento.total);
  total.append(rotulo, valorTotal);

  caixa.append(selo, titulo, linha, itens, total);

  if (agendamento.obs) {
    const obs = document.createElement("p");
    obs.className = "comprovante__obs";
    obs.textContent = agendamento.obs;
    caixa.append(obs);
  }

  const lembrete = document.createElement("p");
  lembrete.className = "comprovante__aviso";
  lembrete.textContent =
    "Leve o pet com 10 minutos de folga. Se precisar desmarcar, é só ligar.";

  const acoes = document.createElement("p");
  acoes.className = "caixa__acoes";

  const verAgenda = document.createElement("a");
  verAgenda.className = "botao botao--destaque";
  verAgenda.href = "agendamentos.html";
  verAgenda.textContent = "Ver agendamentos";

  const outro = document.createElement("a");
  outro.className = "botao";
  outro.href = "index.html";
  outro.textContent = "Agendar outro";

  acoes.append(verAgenda, outro);
  caixa.append(lembrete, acoes);

  return caixa;
}

// ===== Envio =====

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const escolhidas = marcadas();
  const dados = new FormData(formulario);
  const tutor = (dados.get("tutor") || "").trim();
  const pet = (dados.get("pet") || "").trim();
  const data = campoData.value;
  const horario = campoHorario.value;

  // As mesmas conferências que o PHP faz, já que aqui não há servidor.
  if (escolhidas.length === 0) {
    aviso.textContent = "Escolha pelo menos um serviço para continuar.";
    document.querySelector(".grade").scrollIntoView({ block: "start" });
    return;
  }

  if (tutor === "" || pet === "" || data === "") {
    aviso.textContent = "Preencha seu nome, o nome do pet e a data.";
    return;
  }

  if (data < hoje()) {
    aviso.textContent = "A data já passou. Escolha hoje ou um dia depois.";
    return;
  }

  if ((ocupados[data] || []).includes(horario)) {
    aviso.textContent = `O horário das ${horario} do dia ${diaEMes(data)} já está ocupado.`;
    atualizarHorarios();
    return;
  }

  const servicos = escolhidas.map((caixa) => ({
    nome: caixa.dataset.nome,
    preco: Number(caixa.dataset.preco),
  }));

  const agendamento = {
    tutor,
    pet,
    especie: dados.get("especie") === "Gato" ? "Gato" : "Cachorro",
    data,
    horario,
    servicos,
    obs: (dados.get("obs") || "").trim(),
    total: servicos.reduce((soma, s) => soma + s.preco, 0),
    criado: new Date().toISOString(),
  };

  if (!salvarAgendamento(agendamento)) {
    aviso.textContent =
      "O navegador não deixou guardar o agendamento. Saia da janela anônima e tente de novo.";
    return;
  }

  ocupados = horariosOcupados(lerAgendamentos());

  document.querySelector("#abertura").hidden = true;
  formulario.hidden = true;
  confirmacao.hidden = false;
  confirmacao.append(montarComprovante(agendamento));
  window.scrollTo({ top: 0 });
});

// ===== Início =====

campoData.min = hoje();
campoData.value = hoje();
montarHorarios();
montarVagas();
atualizarHorarios();
atualizarResumo();
campoData.addEventListener("change", atualizarHorarios);

console.log("Pet shop carregado");
