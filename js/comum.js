// Funções usadas pelas duas páginas do site.
// A agenda fica no banco D1 da Cloudflare, atrás de /api/agendamentos,
// então todo mundo que abre o site vê os mesmos agendamentos.

const API = "/api/agendamentos";

// Lista os agendamentos salvos. Falhou a rede, levanta o erro para a
// página dizer o que houve, em vez de parecer uma agenda vazia.
async function lerAgendamentos() {
  const resposta = await fetch(API, { headers: { accept: "application/json" } });

  if (!resposta.ok) {
    throw new Error("A agenda não respondeu.");
  }

  const corpo = await resposta.json();
  return corpo.agendamentos || [];
}

// Manda o pedido ao servidor, que confere tudo de novo e refaz a conta
// com os preços dele. Devolve { agendamento } ou { erros: [...] }.
async function salvarAgendamento(pedido) {
  const resposta = await fetch(API, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(pedido),
  });

  return resposta.json();
}

// 85 -> "R$ 85,00"
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// ===== Datas =====

// "2026-12-18", no fuso local (toISOString usaria UTC e erraria o dia à noite).
function dataParaTexto(data) {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function hoje() {
  return dataParaTexto(new Date());
}

function somarDias(texto, dias) {
  const data = new Date(texto + "T12:00:00");
  data.setDate(data.getDate() + dias);
  return dataParaTexto(data);
}

const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira",
              "quinta-feira", "sexta-feira", "sábado"];

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
               "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// "2026-12-18" -> "sexta-feira, 18 de dezembro"
function dataPorExtenso(texto) {
  const data = new Date(texto + "T12:00:00");
  return `${DIAS[data.getDay()]}, ${data.getDate()} de ${MESES[data.getMonth()]}`;
}

// "2026-12-18" -> "18/12"
function diaEMes(texto) {
  const [, mes, dia] = texto.split("-");
  return `${dia}/${mes}`;
}

function rotuloDoDia(texto) {
  if (texto === hoje()) {
    return "hoje";
  }

  if (texto === somarDias(hoje(), 1)) {
    return "amanhã";
  }

  return dataPorExtenso(texto);
}

// ===== Disponibilidade =====
// A loja atende de hora em hora, das 8h às 17h, um pet por vez.

function horariosDoDia() {
  const horarios = [];

  for (let h = 8; h <= 17; h++) {
    horarios.push(String(h).padStart(2, "0") + ":00");
  }

  return horarios;
}

// { "2026-12-18": ["14:00"] }
function horariosOcupados(lista) {
  const ocupados = {};

  lista.forEach((a) => {
    (ocupados[a.data] = ocupados[a.data] || []).push(a.horario);
  });

  return ocupados;
}

// Hoje, só conta o que ainda não passou.
function horariosLivres(data, ocupados) {
  const tomados = ocupados[data] || [];
  const horaAgora = data === hoje() ? new Date().getHours() : -1;

  return horariosDoDia().filter(
    (hora) => !tomados.includes(hora) && Number(hora.slice(0, 2)) > horaAgora
  );
}

// Primeiro dia, a partir de hoje, que ainda tem vaga.
function proximoDiaComVaga(ocupados, diasAFrente = 30) {
  for (let i = 0; i <= diasAFrente; i++) {
    const data = somarDias(hoje(), i);
    const livres = horariosLivres(data, ocupados);

    if (livres.length > 0) {
      return { data, livres };
    }
  }

  return { data: hoje(), livres: [] };
}
