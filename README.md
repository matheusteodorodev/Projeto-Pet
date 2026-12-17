# Pet Shop Amigo Fiel

Site de agendamento para um pet shop: o cliente escolhe os serviços, vê o total
somando na hora e marca o horário. Banho, tosa, consulta veterinária, vacina e ração.

**No ar:** <https://projeto-pet.matheusteodoro04102004.workers.dev/>

---

## Duas versões do mesmo site

O projeto tem duas versões, com o mesmo visual e as mesmas regras. Mudam só o
lugar onde a lógica roda e onde os agendamentos ficam guardados.

### 1. Cloudflare Worker + D1 — na raiz

É a versão publicada. As páginas são HTML, CSS e JavaScript comuns; um Worker
responde a `/api/agendamentos` e guarda tudo no banco D1 `amigo-fiel`. Como a
agenda fica no banco, **todo mundo que abre o site vê os mesmos agendamentos**,
de qualquer aparelho.

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Página de agendar: serviços, formulário e comprovante |
| `agendamentos.html` | Agenda, agrupada por dia |
| `js/comum.js` | Conversa com a API, datas e disponibilidade |
| `js/agendar.js` | Lógica da página de agendar |
| `js/agenda.js` | Monta a tabela da agenda |
| `src/index.js` | O Worker: a API e a validação de verdade |
| `src/sessao.js` | Login da agenda: cookie assinado |
| `entrar.html`, `js/entrar.js` | Tela de entrar na agenda |
| `src/servicos.js` | Catálogo e preços no servidor |
| `wrangler.jsonc` | Configuração do Worker e da ligação com o D1 |
| `schema.sql` | Estrutura do banco, para registro |
| `.assetsignore` | O que não vai para a web |

Cada `git push` na `master` republica sozinho.

#### A API

| Rota | O que faz |
| --- | --- |
| `GET /api/agendamentos` | Lista o que está marcado — **só com sessão** |
| `POST /api/agendamentos` | Recebe o pedido, confere, calcula e grava |
| `POST /api/entrar` | Confere a senha e devolve o cookie da sessão |
| `POST /api/sair` | Apaga o cookie |

O `POST` recebe só os **códigos** dos serviços, nunca preços: quem soma é o
Worker, com os valores de `src/servicos.js`.

#### A senha da agenda

Marcar um horário é público, como tem que ser. **Ver a agenda não**: ela mostra
nome, telefone e rotina dos clientes. `/agendamentos` e o `GET` da API pedem
uma sessão; sem ela, a página manda para `/entrar`.

A senha fica no segredo `SENHA_AGENDA` do Worker — nunca no repositório. No
painel da Cloudflare: **Workers e Pages → projeto-pet → Settings → Variables and
Secrets → Add → Secret**, com o nome `SENHA_AGENDA`.

Sem esse segredo ninguém entra, de propósito: se faltar, a agenda fica fechada
em vez de ficar aberta por engano.

O cookie não guarda a senha. Guarda a validade e uma assinatura HMAC-SHA256
dela, feita com a senha como chave, e vale 12 horas. Mudar a validade na mão
invalida a assinatura. O cookie é `HttpOnly`, então o JavaScript da página não
o alcança, e `SameSite=Lax`.

#### Rodando na sua máquina

Crie um `.dev.vars` com uma senha de teste (o arquivo é ignorado pelo git):

```
SENHA_AGENDA=uma-senha-qualquer-de-teste
```

E rode:

```bash
npx wrangler d1 execute amigo-fiel --local --file=schema.sql
npx wrangler dev --local
```

O `--local` usa um banco separado, na sua máquina, sem tocar no que está no ar.

### 2. Versão PHP — em `server/`

É o projeto do guia, com a lógica no servidor. Precisa de PHP 8 ou mais novo.
Na raiz do projeto:

```bash
php -S localhost:8000
```

Depois abra <http://localhost:8000/server/index.php>.

| Arquivo | Para que serve |
| --- | --- |
| `server/servicos.php` | Catálogo de serviços, preços e funções de apoio |
| `server/topo.php` | Começo do HTML, marca e menu, usado nas 3 páginas |
| `server/rodape.php` | Fim do HTML, usado nas 3 páginas |
| `server/index.php` | Serviços e formulário de agendamento |
| `server/agendar.php` | Recebe o POST, valida, calcula, salva e confirma |
| `server/agendamentos.php` | Agenda do dono da loja, agrupada por dia |
| `js/console.js` | Interação da versão PHP |
| `db/agendamentos.json` | Criado pelo PHP no primeiro agendamento |

O `styles/index.css` atende as duas versões.

---

## O que o site faz

- O topo da página inicial mostra os **próximos horários livres de verdade**,
  lidos dos agendamentos já feitos. Clicar num deles preenche data e hora.
- O horário já marcado aparece **bloqueado** no campo, antes do envio, em vez de
  o cliente descobrir o choque depois de preencher tudo.
- O resumo lateral lista os serviços escolhidos item a item com o total, e vira
  barra fixa no rodapé da tela no celular.
- O comprovante sai com os serviços, o valor e a data por extenso.

## Regras aplicadas antes de gravar

- O total é **recalculado no servidor**, a partir do catálogo dele, nunca de um
  valor que tenha chegado pelo formulário.
- "Banho e tosa" substitui "Banho" e "Tosa": o combo não cobra duas vezes.
- Não aceita data passada nem horário fora das 08:00 às 17:00.
- Não aceita dois agendamentos na mesma data e horário. No site publicado quem
  garante isso é um índice único em (data, horário) no próprio banco, então nem
  duas pessoas confirmando no mesmo instante conseguem furar.
- O que o usuário digitou nunca é interpretado como HTML: `htmlspecialchars` na
  versão PHP, `textContent` na estática.
- A agenda inteira só sai para quem tem sessão. A versão PHP **não** tem essa
  proteção: ela é o exercício do guia, para rodar na sua máquina.

## Ao mexer nos preços

Os preços aparecem em três lugares, e precisam bater:

- `src/servicos.js` — manda no site publicado, é quem faz a conta final
- `index.html`, nos atributos `data-preco` — só o que o cliente vê somando
- `server/servicos.php` — a versão PHP, independente das outras duas
