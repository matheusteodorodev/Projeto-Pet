// Login da agenda. A senha vive no segredo SENHA_AGENDA do Worker, nunca
// no repositorio. O cookie nao guarda a senha: guarda a validade e uma
// assinatura dela, feita com a senha como chave. Sem a senha ninguem
// consegue forjar um cookie valido.

const COOKIE = "agenda_sessao";
const DOZE_HORAS = 12 * 60 * 60;

async function assinar(texto, senha) {
  const chave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(senha),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const assinatura = await crypto.subtle.sign(
    "HMAC",
    chave,
    new TextEncoder().encode(texto)
  );

  return [...new Uint8Array(assinatura)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Compara sem deixar o tempo de resposta contar quantos caracteres batem.
function iguais(a, b) {
  if (a.length !== b.length) {
    return false;
  }

  let diferenca = 0;

  for (let i = 0; i < a.length; i++) {
    diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diferenca === 0;
}

export async function criarCookie(senha) {
  const expira = Math.floor(Date.now() / 1000) + DOZE_HORAS;
  const valor = `${expira}.${await assinar(String(expira), senha)}`;

  return (
    `${COOKIE}=${valor}; HttpOnly; Secure; SameSite=Lax; Path=/; ` +
    `Max-Age=${DOZE_HORAS}`
  );
}

export function cookieVazio() {
  return `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

export async function estaLogado(request, env) {
  // Sem segredo configurado, ninguem entra: a agenda fica fechada
  // em vez de ficar aberta por engano.
  if (!env.SENHA_AGENDA) {
    return false;
  }

  const cabecalho = request.headers.get("cookie") || "";

  const bruto = cabecalho
    .split(";")
    .map((parte) => parte.trim())
    .find((parte) => parte.startsWith(COOKIE + "="));

  if (!bruto) {
    return false;
  }

  const [expira, assinatura] = bruto.slice(COOKIE.length + 1).split(".");

  if (!expira || !assinatura) {
    return false;
  }

  if (Number(expira) < Math.floor(Date.now() / 1000)) {
    return false;
  }

  return iguais(assinatura, await assinar(expira, env.SENHA_AGENDA));
}

export function senhaConfere(enviada, env) {
  if (!env.SENHA_AGENDA) {
    return false;
  }

  return iguais(String(enviada || ""), env.SENHA_AGENDA);
}
