// Funções usadas pelas duas páginas da versão estática do site.
// Sem servidor: os agendamentos ficam no localStorage do navegador.

const CHAVE = "amigofiel:agendamentos";

function lerAgendamentos() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE));
    return Array.isArray(guardado) ? guardado : [];
  } catch (erro) {
    // Se o conteúdo estiver corrompido, recomeça em vez de quebrar a página.
    return [];
  }
}

function salvarAgendamento(agendamento) {
  const lista = lerAgendamentos();
  lista.push(agendamento);

  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
    return true;
  } catch (erro) {
    // Navegador com armazenamento bloqueado (janela anônima, por exemplo).
    return false;
  }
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
