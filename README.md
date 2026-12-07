# Palazzo Barber — Agenda online

Site estático (HTML + CSS + JS, sem dependências) com as abas:

- **Início** — apresentação da barbearia
- **Cortes** — modelos de corte com foto, preço e duração
- **Preços** — tabela de valores
- **Funcionamento** — horários da semana e status "aberto/fechado agora"
- **Horários livres** — agenda: serviço → dia → horário → cadastro (nome + telefone) → abre o WhatsApp da barbearia com a mensagem pronta
- **Referências** — galeria de cortes de clientes

## Como personalizar

Tudo fica em **`config.js`**:

- `whatsapp`: número que recebe os agendamentos (55 + DDD + número, só dígitos)
- `servicos`: nomes, preços, duração e foto de cada corte
- `funcionamento`: horários de cada dia da semana (`null` = fechado)
- `galeria`: fotos de referência dos clientes
- `endereco`, `instagram`

Fotos: coloque os arquivos em `assets/cortes/` e `assets/galeria/` com os nomes do `config.js`.
Enquanto a foto não existir, aparece um card com o nome do corte no lugar.

## Como abrir

Abra `index.html` no navegador, ou publique a pasta em qualquer hospedagem estática
(GitHub Pages, Netlify, Vercel).

## Observação

Os horários ocupados ficam salvos no navegador de cada cliente (localStorage).
A confirmação de verdade acontece no WhatsApp. Para bloquear horários entre todos os
clientes em tempo real, é preciso um backend (ex.: Firebase/Supabase).

## Agendamento direto no WhatsApp da barbearia (sem o cliente enviar mensagem)

O site usa o serviço gratuito **CallMeBot** para mandar o agendamento direto para o
WhatsApp da barbearia. Ele precisa ser ativado **uma vez**, no celular do número da barbearia:

1. Acesse https://www.callmebot.com/blog/free-api-whatsapp-messages/
2. Siga as instruções da página: salvar o número do CallMeBot nos contatos e mandar a
   mensagem de ativação que ela indica.
3. Você vai receber uma **apikey** (um número) pelo WhatsApp.
4. Coloque essa chave em `config.js`, no campo `callmebotApiKey`.

Com a chave configurada, quando o cliente confirma o agendamento:
- a barbearia recebe no WhatsApp: nome, telefone, serviço, dia e horário do cliente;
- a mensagem traz um link; ao tocar, abre a conversa com o cliente já com o texto de
  confirmação pronto, é só enviar.

Sem a chave (campo vazio), o site usa o modo antigo: abre o WhatsApp do cliente para ele enviar.
