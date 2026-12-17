// Worker do Pet Shop Amigo Fiel.
// Responde a /api/agendamentos e entrega o resto como arquivo estatico.
// E aqui que mora a validacao: o navegador ajuda, mas quem decide e este
// arquivo, porque qualquer um pode alterar a pagina antes de enviar.

import { SERVICOS, horariosDoDia, hojeNoBrasil } from "./servicos.js";
import {
  criarCookie,
  cookieVazio,
  estaLogado,
  senhaConfere,
} from "./sessao.js";

function json(corpo, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

// Guarda o texto que veio do formulario: corta espacos e limita o tamanho.
function texto(valor, limite) {
  return typeof valor === "string" ? valor.trim().slice(0, limite) : "";
}

function linhaParaAgendamento(linha) {
  return {
    id: linha.id,
    tutor: linha.tutor,
    pet: linha.pet,
    especie: linha.especie,
    data: linha.data,
    horario: linha.horario,
    servicos: JSON.parse(linha.servicos),
    obs: linha.obs,
    total: linha.total,
    criado: linha.criado,
  };
}

// A agenda inteira e dado de cliente: so a loja ve, depois de entrar.
// Marcar um horario continua aberto a qualquer um.
async function listar(env) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM agendamentos ORDER BY data, horario"
  ).all();

  return json({ agendamentos: results.map(linhaParaAgendamento) });
}

async function criar(request, env) {
  let corpo;

  try {
    corpo = await request.json();
  } catch (erro) {
    return json({ erros: ["Não foi possível ler o formulário."] }, 400);
  }

  const tutor = texto(corpo.tutor, 80);
  const pet = texto(corpo.pet, 80);
  const obs = texto(corpo.obs, 300);
  const data = texto(corpo.data, 10);
  const horario = texto(corpo.horario, 5);
  const especie = corpo.especie === "Gato" ? "Gato" : "Cachorro";

  // So entram codigos que existem no catalogo deste arquivo.
  let codigos = Array.isArray(corpo.servicos)
    ? corpo.servicos.filter((c) => typeof c === "string" && SERVICOS[c])
    : [];

  // O combo ja inclui os avulsos: quem marcou "Banho e tosa" nao paga os dois.
  codigos.forEach((codigo) => {
    (SERVICOS[codigo].substitui || []).forEach((incluido) => {
      codigos = codigos.filter((c) => c !== incluido);
    });
  });

  const servicos = codigos.map((codigo) => ({
    nome: SERVICOS[codigo].nome,
    preco: SERVICOS[codigo].preco,
  }));

  const total = servicos.reduce((soma, s) => soma + s.preco, 0);

  const erros = [];

  if (tutor === "") {
    erros.push("Informe o seu nome.");
  }

  if (pet === "") {
    erros.push("Informe o nome do pet.");
  }

  if (servicos.length === 0) {
    erros.push("Escolha pelo menos um serviço.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    erros.push("Escolha uma data.");
  } else if (data < hojeNoBrasil()) {
    erros.push("A data já passou. Escolha hoje ou um dia depois.");
  }

  if (!horariosDoDia().includes(horario)) {
    erros.push("Escolha um horário entre 08:00 e 17:00.");
  }

  if (erros.length > 0) {
    return json({ erros }, 422);
  }

  try {
    const linha = await env.DB.prepare(
      `INSERT INTO agendamentos (tutor, pet, especie, data, horario, servicos, obs, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING *`
    )
      .bind(tutor, pet, especie, data, horario, JSON.stringify(servicos), obs, total)
      .first();

    return json({ agendamento: linhaParaAgendamento(linha) }, 201);
  } catch (erro) {
    // O indice unico (data, horario) recusa o segundo agendamento no
    // mesmo horario, inclusive quando duas pessoas confirmam ao mesmo tempo.
    if (String(erro).includes("UNIQUE")) {
      return json(
        { erros: [`O horário das ${horario} nesse dia já está ocupado.`] },
        409
      );
    }

    return json({ erros: ["Não foi possível salvar. Tente de novo."] }, 500);
  }
}

async function entrar(request, env) {
  let corpo;

  try {
    corpo = await request.json();
  } catch (erro) {
    corpo = {};
  }

  if (!env.SENHA_AGENDA) {
    return json(
      { erros: ["A senha da agenda ainda não foi configurada."] },
      503
    );
  }

  if (!senhaConfere(corpo.senha, env)) {
    return new Response(JSON.stringify({ erros: ["Senha incorreta."] }), {
      status: 401,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "set-cookie": await criarCookie(env.SENHA_AGENDA),
    },
  });
}

function sair() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "set-cookie": cookieVazio(),
    },
  });
}

// Paginas da agenda: sem sessao, manda para a tela de entrar.
const PAGINAS_DA_LOJA = ["/agendamentos", "/agendamentos.html"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/entrar" && request.method === "POST") {
      return entrar(request, env);
    }

    if (url.pathname === "/api/sair" && request.method === "POST") {
      return sair();
    }

    if (url.pathname === "/api/agendamentos") {
      if (request.method === "GET") {
        if (!(await estaLogado(request, env))) {
          return json({ erros: ["Entre para ver a agenda."] }, 401);
        }

        return listar(env);
      }

      if (request.method === "POST") {
        return criar(request, env);
      }

      return json({ erros: ["Método não aceito aqui."] }, 405);
    }

    if (
      PAGINAS_DA_LOJA.includes(url.pathname) &&
      !(await estaLogado(request, env))
    ) {
      return Response.redirect(new URL("/entrar", url).toString(), 302);
    }

    // Qualquer outro caminho e a pagina em si.
    return env.ASSETS.fetch(request);
  },
};
