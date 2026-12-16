// Tudo que roda no navegador do cliente: o resumo do pedido, o bloqueio
// dos horários já tomados e a conferência antes de enviar.
// O preço que vale é sempre o que o PHP recalcula no agendar.php.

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

// Mapa { "2026-12-18": ["14:00"] } que o PHP imprimiu na página.
const ocupados = JSON.parse(
  document.querySelector("#ocupados")?.textContent || "{}"
);

function formatar(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function marcadas() {
  return Array.from(caixas).filter((caixa) => caixa.checked);
}

// ===== Resumo do pedido =====

function atualizarResumo() {
  const escolhidas = marcadas();
  let total = 0;

  painelItens.textContent = "";

  escolhidas.forEach((caixa) => {
    const preco = Number(caixa.dataset.preco);
    total += preco;

    const item = document.createElement("li");

    const nome = document.createElement("span");
    nome.textContent = caixa.dataset.nome;

    const valor = document.createElement("span");
    valor.textContent = formatar(preco);

    item.append(nome, valor);
    painelItens.append(item);
  });

  totalNaTela.textContent = formatar(total);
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

// ===== Horários =====

// Desabilita no select o que já está marcado para a data escolhida,
// para o cliente não descobrir o choque só depois de enviar.
function atualizarHorarios() {
  const data = campoData.value;
  const tomados = ocupados[data] || [];
  const hoje = new Date().toISOString().slice(0, 10);
  const horaAgora = new Date().getHours();

  let livres = 0;

  Array.from(campoHorario.options).forEach((opcao) => {
    const passou = data === hoje && Number(opcao.value.slice(0, 2)) <= horaAgora;
    const tomado = tomados.includes(opcao.value);

    opcao.disabled = passou || tomado;
    opcao.textContent = tomado ? opcao.value + " — ocupado" : opcao.value;

    if (!opcao.disabled) {
      livres++;
    }
  });

  // Se o horário selecionado acabou de ser bloqueado, pula para o próximo livre.
  if (campoHorario.selectedOptions[0]?.disabled) {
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

campoData.addEventListener("change", atualizarHorarios);

// Os horários do topo da página preenchem data e hora de uma vez.
document.querySelectorAll(".vaga").forEach((botao) => {
  botao.addEventListener("click", function () {
    campoData.value = botao.dataset.data;
    atualizarHorarios();
    campoHorario.value = botao.dataset.hora;

    document.querySelectorAll(".vaga").forEach((outro) => {
      outro.classList.toggle("vaga--ativa", outro === botao);
    });

    campoData.closest(".campos").scrollIntoView({ block: "center" });
  });
});

// ===== Envio =====

formulario.addEventListener("submit", function (evento) {
  if (marcadas().length === 0) {
    evento.preventDefault();
    aviso.textContent = "Escolha pelo menos um serviço para continuar.";
    document.querySelector(".grade").scrollIntoView({ block: "start" });
  }
});

atualizarResumo();
atualizarHorarios();

console.log("Pet shop carregado");
