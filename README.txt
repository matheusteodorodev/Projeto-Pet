Pet Shop Amigo Fiel
===================

Site de agendamento de banho, tosa, consulta veterinaria, vacina e racao.
O cliente escolhe os servicos, ve o total somando na hora e agenda.

Existem duas versoes do mesmo site, com o mesmo visual:

1) Versao estatica (HTML + CSS + JS), na raiz
---------------------------------------------
Abre direto, sem servidor e sem PHP. E a que esta publicada no Cloudflare
Workers. Basta abrir index.html, por duplo clique ou pela URL do site.

  index.html          Pagina de agendar: servicos, formulario e comprovante
  agendamentos.html   Agenda, agrupada por dia
  js/comum.js         Dados guardados, datas e disponibilidade
  js/agendar.js       Logica da pagina de agendar
  js/agenda.js        Monta a tabela da agenda

Os agendamentos ficam no localStorage do navegador. Ou seja: cada
navegador ve apenas o que foi agendado nele mesmo, e limpar os dados do
site apaga a agenda. Para varios aparelhos verem a mesma agenda e preciso
um servidor de verdade, que e a versao abaixo.

2) Versao PHP, em server/
-------------------------
E o projeto do guia, com a logica no servidor. Precisa de PHP 8 ou mais
novo. Na raiz do projeto:

    php -S localhost:8000

Depois abra http://localhost:8000/server/index.php

  server/servicos.php      Catalogo de servicos, precos e funcoes de apoio
  server/topo.php          Comeco do HTML, marca e menu (usado nas 3 paginas)
  server/rodape.php        Fim do HTML (usado nas 3 paginas)
  server/index.php         Cards de servicos + formulario de agendamento
  server/agendar.php       Recebe o POST, valida, calcula, salva e confirma
  server/agendamentos.php  Agenda do dono da loja, agrupada por dia
  js/console.js            Interacao da versao PHP
  db/agendamentos.json     Criado pelo PHP no primeiro agendamento

styles/index.css atende as duas versoes.

Atencao: os precos aparecem em dois lugares, em server/servicos.php e nos
atributos data-preco do index.html. Mudou um, mude o outro.

O que o site faz
----------------
- O topo da pagina inicial mostra os proximos horarios livres de verdade,
  lidos dos agendamentos ja feitos. Clicar num deles preenche data e hora.
- O horario ja marcado aparece bloqueado no campo, antes do envio.
- O resumo lateral lista os servicos escolhidos e o total, e vira barra
  fixa no rodape da tela no celular.

Regras aplicadas antes de gravar
--------------------------------
- O total e recalculado a partir dos precos do proprio site, nunca de um
  valor que tenha vindo do formulario.
- "Banho e tosa" substitui "Banho" e "Tosa": o combo nao cobra duas vezes.
- Nao aceita data passada nem horario fora das 08:00 as 17:00.
- Nao aceita dois agendamentos na mesma data e horario.
- Na versao PHP, tudo que o usuario digitou passa por htmlspecialchars; na
  estatica, o texto entra pelo textContent, que nao interpreta HTML.
