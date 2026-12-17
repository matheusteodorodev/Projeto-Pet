# Pet Shop Amigo Fiel

Site de agendamento para um pet shop: o cliente escolhe os serviços, vê o total
somando na hora e marca o horário. Banho, tosa, consulta veterinária, vacina e ração.

**No ar:** <https://projeto-pet.matheusteodoro04102004.workers.dev/>

---

## Duas versões do mesmo site

O projeto tem duas versões, com o mesmo visual e as mesmas regras. Mudam só o
lugar onde a lógica roda e onde os agendamentos ficam guardados.

### 1. Versão estática — na raiz

HTML, CSS e JavaScript puros. Abre sem servidor e sem PHP, por duplo clique no
`index.html` ou pela URL acima. É a que está publicada na Cloudflare.

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Página de agendar: serviços, formulário e comprovante |
| `agendamentos.html` | Agenda, agrupada por dia |
| `js/comum.js` | Dados guardados, datas e disponibilidade |
| `js/agendar.js` | Lógica da página de agendar |
| `js/agenda.js` | Monta a tabela da agenda |

Os agendamentos ficam no `localStorage` do navegador. Ou seja: **cada navegador
vê apenas o que foi marcado nele mesmo**, e limpar os dados do site apaga a
agenda. Para vários aparelhos verem a mesma agenda é preciso um servidor, que é
a versão abaixo.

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

- O total é **recalculado a partir dos preços do próprio site**, nunca de um
  valor que tenha chegado pelo formulário.
- "Banho e tosa" substitui "Banho" e "Tosa": o combo não cobra duas vezes.
- Não aceita data passada nem horário fora das 08:00 às 17:00.
- Não aceita dois agendamentos na mesma data e horário.
- O que o usuário digitou nunca é interpretado como HTML: `htmlspecialchars` na
  versão PHP, `textContent` na estática.

## Ao mexer nos preços

Os preços aparecem em dois lugares: `server/servicos.php` e os atributos
`data-preco` do `index.html`. Mudou um, mude o outro.
