// Tela de entrar na agenda. A senha vai para o Worker e não fica guardada
// aqui: quem volta é um cookie assinado, que o navegador manda sozinho.

const formulario = document.querySelector("#form-entrar");
const campoSenha = document.querySelector("#campo-senha");
const aviso = document.querySelector("#aviso");
const botao = formulario.querySelector("button[type=submit]");

document.querySelector("#ano").textContent = new Date().getFullYear();

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  aviso.textContent = "";
  botao.disabled = true;
  botao.textContent = "Entrando…";

  let resposta;

  try {
    resposta = await fetch("/api/entrar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ senha: campoSenha.value }),
    });
  } catch (erro) {
    aviso.textContent = "Sem conexão. Tente de novo.";
    botao.disabled = false;
    botao.textContent = "Entrar";
    return;
  }

  if (resposta.ok) {
    window.location.href = "agendamentos.html";
    return;
  }

  const corpo = await resposta.json().catch(() => ({}));

  aviso.textContent = (corpo.erros || ["Não deu para entrar."]).join(" ");
  campoSenha.value = "";
  campoSenha.focus();
  botao.disabled = false;
  botao.textContent = "Entrar";
});
