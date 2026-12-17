// Catalogo do pet shop. Esta e a fonte dos precos no servidor: o Worker
// sempre refaz a conta com estes valores, nunca com o que veio do navegador.
// Ao mudar um preco aqui, mude tambem o data-preco do index.html.

export const SERVICOS = {
  banho: { nome: "Banho", preco: 50 },
  tosa: { nome: "Tosa", preco: 45 },
  banho_tosa: { nome: "Banho e tosa", preco: 85, substitui: ["banho", "tosa"] },
  veterinario: { nome: "Consulta veterinária", preco: 120 },
  vacina: { nome: "Vacina V10", preco: 90 },
  racao: { nome: "Ração premium 3 kg", preco: 70 },
};

// A loja atende de hora em hora, das 8h as 17h.
export function horariosDoDia() {
  const horarios = [];

  for (let h = 8; h <= 17; h++) {
    horarios.push(String(h).padStart(2, "0") + ":00");
  }

  return horarios;
}

// O Worker roda em UTC, mas a loja fica no Brasil: sem isto, a virada do
// dia acontece na hora errada e agendamentos de hoje viram "data passada".
export function hojeNoBrasil() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}
