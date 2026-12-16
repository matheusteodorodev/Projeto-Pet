Pet Shop Amigo Fiel
===================

Site de agendamento de banho, tosa, consulta veterinaria, vacina e racao.
O cliente escolhe os servicos, ve o total somando na hora e agenda; o PHP
valida, recalcula o preco com os precos do servidor e grava o agendamento.

Como rodar
----------
Precisa de PHP 8 ou mais novo. Na raiz do projeto:

    php -S localhost:8000

Depois abra http://localhost:8000/server/index.php no navegador.

No Laboratorio PHP (projeto em branco), crie as abas com os nomes dos
arquivos de server/ e ajuste os caminhos do CSS e do JS no topo.php e no
index.php, porque no laboratorio todos os arquivos ficam na mesma pasta.

Arquivos
--------
server/servicos.php      Catalogo de servicos, precos e funcoes de apoio
server/topo.php          Comeco do HTML, marca e menu (usado nas 3 paginas)
server/rodape.php        Fim do HTML (usado nas 3 paginas)
server/index.php         Cards de servicos + formulario de agendamento
server/agendar.php       Recebe o POST, valida, calcula, salva e confirma
server/agendamentos.php  Agenda do dono da loja, agrupada por dia
styles/index.css         Todo o visual
js/console.js            Soma do total em tempo real e validacao no envio
db/agendamentos.json     Criado pelo PHP no primeiro agendamento
index.html               Encaminha para server/index.php

O que o site faz
----------------
- O topo da pagina inicial mostra os proximos horarios livres de verdade,
  lidos do arquivo de agendamentos. Clicar num deles preenche data e hora.
- O horario ja marcado aparece bloqueado no select, antes do envio.
- O resumo lateral lista os servicos escolhidos e o total, e vira barra
  fixa no rodape da tela no celular.

Regras que o servidor aplica
----------------------------
- O total e sempre recalculado com os precos de servicos.php, nunca com o
  data-preco que veio do navegador.
- "Banho e tosa" substitui "Banho" e "Tosa": o combo nao cobra duas vezes.
- Nao aceita data passada nem horario fora das 08:00 as 17:00.
- Nao aceita dois agendamentos na mesma data e horario.
- Tudo que o usuario digitou passa por htmlspecialchars antes de aparecer.
