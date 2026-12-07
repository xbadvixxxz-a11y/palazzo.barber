/* =========================================================
   PALAZZO BARBER — CONFIGURAÇÃO
   Edite este arquivo para mudar WhatsApp, cortes, preços,
   horários e fotos. Não precisa mexer no resto do código.
   ========================================================= */

const CONFIG = {
  nome: "Palazzo Barber",

  // Número do WhatsApp que recebe os agendamentos.
  // Formato: 55 + DDD + número, só dígitos. Ex.: "5511987654321"
  whatsapp: "5500000000000",

  endereco: "Rua Exemplo, 123 — Centro",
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
    { id: "corte",       nome: "Corte Clássico",      preco: 45,  duracao: 30, foto: "assets/cortes/classico.jpg",    desc: "Tesoura e máquina, acabamento na navalha." },
    { id: "degrade",     nome: "Degradê",             preco: 50,  duracao: 40, foto: "assets/cortes/degrade.jpg",     desc: "Fade baixo, médio ou alto, transição perfeita." },
    { id: "social",      nome: "Corte Social",        preco: 45,  duracao: 30, foto: "assets/cortes/social.jpg",      desc: "Elegante e discreto, ideal para o dia a dia." },
    { id: "barba",       nome: "Barba Completa",      preco: 35,  duracao: 30, foto: "assets/cortes/barba.jpg",       desc: "Toalha quente, navalha e hidratação." },
    { id: "combo",       nome: "Corte + Barba",       preco: 75,  duracao: 60, foto: "assets/cortes/combo.jpg",       desc: "O tratamento completo Palazzo." },
    { id: "infantil",    nome: "Corte Infantil",      preco: 40,  duracao: 30, foto: "assets/cortes/infantil.jpg",    desc: "Até 12 anos, com toda paciência." },
    { id: "sobrancelha", nome: "Sobrancelha",         preco: 15,  duracao: 10, foto: "assets/cortes/sobrancelha.jpg", desc: "Design na navalha." },
    { id: "platinado",   nome: "Platinado / Nevou",   preco: 120, duracao: 120, foto: "assets/cortes/platinado.jpg",  desc: "Descoloração com tonalização." },
  ],

  // Referências de cortes de clientes (galeria).
  // Coloque as fotos em assets/galeria/ e liste aqui.
  galeria: [
    { foto: "assets/galeria/1.jpg", titulo: "Low Fade + Barba",    cliente: "Lucas" },
    { foto: "assets/galeria/2.jpg", titulo: "Mid Fade Texturizado", cliente: "Rafael" },
    { foto: "assets/galeria/3.jpg", titulo: "Social Clássico",     cliente: "André" },
    { foto: "assets/galeria/4.jpg", titulo: "Nevou",               cliente: "Gabriel" },
    { foto: "assets/galeria/5.jpg", titulo: "Corte Infantil",      cliente: "Pedro" },
    { foto: "assets/galeria/6.jpg", titulo: "Barba Desenhada",     cliente: "Matheus" },
  ],
};
