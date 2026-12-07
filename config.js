/* =========================================================
   PALAZZO BARBER — CONFIGURAÇÃO
   Edite este arquivo para mudar WhatsApp, cortes, preços,
   horários e fotos. Não precisa mexer no resto do código.
   ========================================================= */

const CONFIG = {
  nome: "Palazzo Barber",

  // Número do WhatsApp que recebe os agendamentos.
  // Formato: 55 + DDD + número, só dígitos. Ex.: "5511987654321"
  whatsapp: "5535992185770",

  // Chave do CallMeBot: faz o agendamento chegar DIRETO no WhatsApp acima,
  // sem o cliente precisar enviar mensagem. Veja o passo a passo no README.
  // Deixe vazio ("") para usar o modo antigo (cliente envia pelo WhatsApp).
  callmebotApiKey: "",

  endereco: "Av. Monsenhor Mancini, 450 - Vila Dalva, São Sebastião do Paraíso - MG, 37950-000",
  instagram: "@palazzobarber",

  // Intervalo entre horários na agenda (minutos)
  intervaloMin: 30,

  // Quantos dias à frente o cliente pode agendar
  diasAntecedencia: 14,

  // Horário de funcionamento. 0 = domingo ... 6 = sábado.
  // null = fechado. Pausa (almoço) é opcional.
  funcionamento: {
    0: null,
    1: null,
    2: { abre: "09:00", fecha: "20:00", pausa: ["12:00", "13:00"] },
    3: { abre: "09:00", fecha: "20:00", pausa: ["12:00", "13:00"] },
    4: { abre: "09:00", fecha: "20:00", pausa: ["12:00", "13:00"] },
    5: { abre: "09:00", fecha: "20:00", pausa: ["12:00", "13:00"] },
    6: { abre: "08:00", fecha: "18:00" },
  },

  // Modelos de corte / serviços.
  // foto: coloque a imagem em assets/cortes/ com o nome indicado.
  // Se a foto não existir, aparece um card elegante no lugar.
  servicos: [
    { id: "corte",   nome: "Corte Clássico", preco: 30, duracao: 30, foto: "assets/cortes/classico.jpg", desc: "Tesoura e máquina, acabamento na navalha." },
    { id: "degrade", nome: "Degradê",        preco: 35, duracao: 40, foto: "assets/cortes/degrade.jpg",  desc: "Fade baixo, médio ou alto, transição perfeita." },
    { id: "social",  nome: "Corte Social",   preco: 35, duracao: 30, foto: "assets/cortes/social.jpg",   desc: "Elegante e discreto, ideal para o dia a dia." },
    { id: "barba",   nome: "Barba Completa", preco: 30, duracao: 30, foto: "assets/cortes/barba.jpg",    desc: "Toalha quente, navalha e hidratação." },
    { id: "combo",   nome: "Corte + Barba",  preco: 55, duracao: 60, foto: "assets/cortes/combo.jpg",    desc: "O tratamento completo Palazzo." },
  ],

  // Referências de cortes de clientes (galeria).
  // Coloque as fotos em assets/galeria/ e liste aqui.
  galeria: [
    { foto: "assets/galeria/jit-fade-1.jpg",   titulo: "JIT Fade",   cliente: "Com mechas loiras" },
    { foto: "assets/galeria/jit-fade-2.jpg",   titulo: "JIT Fade",   cliente: "Com luzes / nevou" },
    { foto: "assets/galeria/taper-fade-1.jpg", titulo: "Taper Fade", cliente: "Cacheado" },
    { foto: "assets/galeria/taper-fade-2.jpg", titulo: "Taper Fade", cliente: "Cacheado com risco" },
    { foto: "assets/galeria/corte-social-1.jpg", titulo: "Corte Social", cliente: "Topete texturizado" },
    { foto: "assets/galeria/corte-social-2.jpg", titulo: "Corte Social", cliente: "Clássico com volume" },
  ],
};
