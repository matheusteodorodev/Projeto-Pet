-- Estrutura do banco D1 (amigo-fiel).
-- Ja foi aplicada; fica aqui para registro e para recriar o banco se preciso.

CREATE TABLE IF NOT EXISTS agendamentos (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  tutor    TEXT NOT NULL,
  pet      TEXT NOT NULL,
  especie  TEXT NOT NULL,
  data     TEXT NOT NULL,          -- "2026-12-18"
  horario  TEXT NOT NULL,          -- "14:00"
  servicos TEXT NOT NULL,          -- JSON: [{"nome":"Banho","preco":50}]
  obs      TEXT NOT NULL DEFAULT '',
  total    REAL NOT NULL,
  criado   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Um atendimento por horario: o proprio banco recusa o segundo,
-- mesmo que duas pessoas confirmem no mesmo instante.
CREATE UNIQUE INDEX IF NOT EXISTS agendamentos_horario
  ON agendamentos (data, horario);
