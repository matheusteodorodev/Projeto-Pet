// Roda no navegador do cliente: soma o total enquanto a pessoa escolhe
// e impede o envio sem serviço. O preço que vale é o do PHP — isto aqui
// é só para a pessoa ver a conta antes de confirmar.

const caixas = document.querySelectorAll(".servico__caixa");
const totalNaTela = document.querySelector("#total");
const contagem = document.querySelector("#contagem");
const formulario = document.querySelector("#form-agendamento");
const aviso = document.querySelector("#aviso");

// 50 -> "R$ 50,00"
function formatar(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function marcadas() {
  return Array.from(caixas).filter((caixa) => caixa.checked);
}

// Recalcula o resumo do rodapé a cada mudança.
function atualizarResumo() {
  const escolhidas = marcadas();
  const total = escolhidas.reduce(
    (soma, caixa) => soma + Number(caixa.dataset.preco),
    0
  );

  totalNaTela.textContent = formatar(total);

  if (escolhidas.length === 0) {
    contagem.textContent = "Nenhum serviço escolhido";
  } else if (escolhidas.length === 1) {
    contagem.textContent = "1 serviço escolhido";
  } else {
    contagem.textContent = escolhidas.length + " serviços escolhidos";
  }

  if (escolhidas.length > 0) {
    aviso.textContent = "";
  }
}

// "Banho e tosa" já inclui banho e tosa: marcar o combo desmarca os dois,
// e marcar um dos dois desmarca o combo.
function resolverCombos(mudou) {
  const incluidos = (mudou.dataset.substitui || "").split(" ").filter(Boolean);

  if (mudou.checked && incluidos.length > 0) {
    caixas.forEach((caixa) => {
      if (incluidos.includes(caixa.value)) {
        caixa.checked = false;
      }
    });
    return;
  }

  if (mudou.checked) {
    caixas.forEach((caixa) => {
      const combo = (caixa.dataset.substitui || "").split(" ");
      if (caixa.checked && combo.includes(mudou.value)) {
        caixa.checked = false;
      }
    });
  }
}

caixas.forEach((caixa) => {
  caixa.addEventListener("change", function () {
    resolverCombos(caixa);
    atualizarResumo();
  });
});

// Última conferência antes de enviar.
formulario.addEventListener("submit", function (evento) {
  if (marcadas().length === 0) {
    evento.preventDefault();
    aviso.textContent = "Escolha pelo menos um serviço para continuar.";
    aviso.scrollIntoView({ block: "center", behavior: "smooth" });
  }
});

// A página pode voltar do histórico com caixas ainda marcadas.
atualizarResumo();

console.log("Pet shop carregado");
