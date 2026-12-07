/* Palazzo Barber — lógica da agenda */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const DIAS_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];
  const LS_CLIENTE = "palazzo.cliente";
  const LS_AGENDA = "palazzo.agendamentos";

  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmtDiaLongo = (d) => `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
  const duracaoTxt = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m} min`);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const load = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* ---------- Toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------- Imagens com fallback ---------- */
  const SCISSORS = '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>';
  function placeholder(label) {
    return `<div class="ph"><div class="ph__inner">${SCISSORS}<span>${esc(label)}</span></div></div>`;
  }
  function imgOrPh(src, label) {
    return `<img src="${esc(src)}" alt="${esc(label)}" loading="lazy" data-ph="${esc(label)}" />`;
  }
  // Troca imagens inexistentes pelo placeholder
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName === "IMG" && img.dataset.ph !== undefined) {
      img.outerHTML = placeholder(img.dataset.ph);
    }
  }, true);

  /* ---------- Abas ---------- */
  const TABS = $$(".panel").map((p) => p.id);
  function showTab(id, focus) {
    if (!TABS.includes(id)) id = "inicio";
    $$(".panel").forEach((p) => (p.hidden = p.id !== id));
    $$(".tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tabLink === id)));
    const active = $(`.tab[data-tab-link="${id}"]`);
    if (active) {
      const nav = $(".tabs");
      nav.scrollTo({ left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2, behavior: "smooth" });
    }
    if (focus) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.addEventListener("hashchange", () => showTab(location.hash.slice(1), true));
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-tab-link]");
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.tabLink;
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    showTab(id, true);
  });
  window.addEventListener("popstate", () => showTab(location.hash.slice(1), true));
  // Setas do teclado nas abas
  $(".tabs").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const tabs = $$(".tab");
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    n.focus(); n.click();
  });

  /* ---------- Status aberto/fechado ---------- */
  function statusAgora() {
    const now = new Date();
    const h = CONFIG.funcionamento[now.getDay()];
    const m = now.getHours() * 60 + now.getMinutes();
    let aberto = false;
    if (h) {
      aberto = m >= toMin(h.abre) && m < toMin(h.fecha);
      if (aberto && h.pausa && m >= toMin(h.pausa[0]) && m < toMin(h.pausa[1])) aberto = false;
    }
    let txt;
    if (aberto) txt = `<span class="dot dot--on"></span> Aberto agora · até ${h.fecha}`;
    else {
      // próximo horário de abertura
      let prox = "";
      for (let i = 0; i < 8; i++) {
        const d = new Date(now); d.setDate(now.getDate() + i);
        const hh = CONFIG.funcionamento[d.getDay()];
        if (!hh) continue;
        if (i === 0) {
          if (h.pausa && m >= toMin(h.pausa[0]) && m < toMin(h.pausa[1])) { prox = `volta às ${h.pausa[1]}`; break; }
          if (m < toMin(hh.abre)) { prox = `abre hoje às ${hh.abre}`; break; }
          continue;
        }
        prox = `abre ${i === 1 ? "amanhã" : DIAS[d.getDay()].toLowerCase()} às ${hh.abre}`;
        break;
      }
      txt = `<span class="dot dot--off"></span> Fechado agora${prox ? " · " + prox : ""}`;
    }
    $("#statusNow").innerHTML = txt;
    $("#statusNow2").innerHTML = txt;
  }

  /* ---------- Render: cortes ---------- */
  function renderCortes() {
    $("#cardsCortes").innerHTML = CONFIG.servicos.map((s) => `
      <article class="card">
        <div class="card__media">
          ${imgOrPh(s.foto, s.nome)}
          <span class="card__price">${brl(s.preco)}</span>
        </div>
        <div class="card__body">
          <h3 class="card__name">${esc(s.nome)}</h3>
          <p class="card__desc">${esc(s.desc)}</p>
          <div class="card__meta">
            <span class="card__time">⏱ ${duracaoTxt(s.duracao)}</span>
            <a href="#agendar" class="btn btn--gold btn--sm" data-tab-link="agendar" data-servico="${s.id}">Agendar</a>
          </div>
        </div>
      </article>`).join("");
  }

  /* ---------- Render: preços ---------- */
  function renderPrecos() {
    $("#menuPrecos").innerHTML = CONFIG.servicos.map((s) => `
      <div class="menu__item">
        <span class="menu__name">${esc(s.nome)}<span class="menu__sub">${esc(s.desc)} · ${duracaoTxt(s.duracao)}</span></span>
        <span class="menu__dots"></span>
        <span class="menu__price">${brl(s.preco)}</span>
        <a href="#agendar" class="btn btn--ghost btn--sm menu__btn" data-tab-link="agendar" data-servico="${s.id}">Agendar</a>
      </div>`).join("");
  }

  /* ---------- Render: funcionamento ---------- */
  function renderHorarios() {
    const hoje = new Date().getDay();
    $("#tabelaHorarios").innerHTML = ORDEM_SEMANA.map((d) => {
      const h = CONFIG.funcionamento[d];
      const cls = ["hours__row", !h && "hours__row--closed", d === hoje && "hours__row--today"].filter(Boolean).join(" ");
      const time = h
        ? `${h.abre} – ${h.fecha}${h.pausa ? `<small>pausa ${h.pausa[0]} – ${h.pausa[1]}</small>` : ""}`
        : "Fechado";
      return `<div class="${cls}"><span class="hours__day">${DIAS[d]}</span><span class="hours__time">${time}</span></div>`;
    }).join("");
    $("#enderecoTxt").textContent = CONFIG.endereco;
    const q = encodeURIComponent(CONFIG.endereco);
    $("#mapsLink").href = `https://www.google.com/maps/search/?api=1&query=${q}`;
    $("#mapsFrame").src = `https://www.google.com/maps?q=${q}&output=embed`;
  }

  /* ---------- Render: galeria ---------- */
  function renderGaleria() {
    $("#galeria").innerHTML = CONFIG.galeria.map((g, i) => `
      <button type="button" class="shot" data-i="${i}">
        <div class="shot__media">${imgOrPh(g.foto, g.titulo)}</div>
        <div class="shot__cap"><strong>${esc(g.titulo)}</strong><span>${esc(g.cliente)}</span></div>
      </button>`).join("");
    const lb = $("#lightbox");
    $("#galeria").addEventListener("click", (e) => {
      const b = e.target.closest(".shot");
      if (!b) return;
      const g = CONFIG.galeria[+b.dataset.i];
      const media = b.querySelector(".shot__media").innerHTML;
      $("#lbMedia").innerHTML = media.replace(' loading="lazy"', "");
      $("#lbCap").textContent = `${g.titulo} — ${g.cliente}`;
      lb.showModal();
    });
    $("#lbFechar").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  /* ---------- Agenda ---------- */
  const state = { servico: null, dia: null, hora: null };
  const getServico = () => CONFIG.servicos.find((s) => s.id === state.servico);

  function agendamentos() {
    // remove agendamentos passados
    const hoje = isoDate(new Date());
    const lista = load(LS_AGENDA, []).filter((a) => a.dia >= hoje);
    save(LS_AGENDA, lista);
    return lista;
  }

  function renderPickServico() {
    $("#pickServico").innerHTML = CONFIG.servicos.map((s) => `
      <button type="button" class="chip" data-id="${s.id}" aria-pressed="${state.servico === s.id}">
        ${esc(s.nome)}<small>${brl(s.preco)} · ${duracaoTxt(s.duracao)}</small>
      </button>`).join("");
  }

  function renderPickDia() {
    const out = [];
    const base = new Date(); base.setHours(0, 0, 0, 0);
    for (let i = 0; i < CONFIG.diasAntecedencia; i++) {
      const d = new Date(base); d.setDate(base.getDate() + i);
      const fechado = !CONFIG.funcionamento[d.getDay()];
      const iso = isoDate(d);
      const wd = i === 0 ? "Hoje" : i === 1 ? "Amanhã" : DIAS_CURTO[d.getDay()];
      out.push(`
        <button type="button" class="day" data-dia="${iso}" ${fechado ? "disabled" : ""} aria-pressed="${state.dia === iso}"
          aria-label="${fmtDiaLongo(d)}${fechado ? " (fechado)" : ""}">
          <span class="day__wd">${wd}</span><span class="day__d">${d.getDate()}</span><span class="day__m">${MESES[d.getMonth()]}</span>
        </button>`);
    }
    $("#pickDia").innerHTML = out.join("");
  }

  function slotsDoDia(iso, dur) {
    const d = fromIso(iso);
    const h = CONFIG.funcionamento[d.getDay()];
    if (!h) return [];
    const ocupados = agendamentos().filter((a) => a.dia === iso).map((a) => [toMin(a.hora), toMin(a.hora) + a.duracao]);
    const now = new Date();
    const ehHoje = iso === isoDate(now);
    const agoraMin = now.getHours() * 60 + now.getMinutes();
    const ini = toMin(h.abre), fim = toMin(h.fecha);
    const pausa = h.pausa ? [toMin(h.pausa[0]), toMin(h.pausa[1])] : null;
    const slots = [];
    for (let t = ini; t + dur <= fim; t += CONFIG.intervaloMin) {
      const e = t + dur;
      if (pausa && t < pausa[1] && e > pausa[0]) continue; // cai na pausa
      let livre = !(ehHoje && t <= agoraMin + 15);
      if (livre && ocupados.some(([a, b]) => t < b && e > a)) livre = false;
      slots.push({ hora: toHHMM(t), livre });
    }
    return slots;
  }

  function renderPickHora() {
    const el = $("#pickHora");
    if (!state.dia) { el.innerHTML = `<p class="muted small">Escolha um dia para ver os horários livres.</p>`; return; }
    const s = getServico();
    const slots = slotsDoDia(state.dia, s ? s.duracao : CONFIG.intervaloMin);
    const livres = slots.filter((x) => x.livre).length;
    if (!slots.length || !livres) {
      el.innerHTML = `<p class="muted small">Sem horários livres neste dia. Tente outro dia.</p>`;
      return;
    }
    el.innerHTML = slots.map((x) => `
      <button type="button" class="slot" data-hora="${x.hora}" ${x.livre ? "" : "disabled"} aria-pressed="${state.hora === x.hora}">${x.hora}</button>`).join("")
      + `<div class="slots__legend"><span><i></i>Livre</span><span class="is-off"><i></i>Ocupado</span><span>${livres} horário${livres > 1 ? "s" : ""} livre${livres > 1 ? "s" : ""}${s ? "" : " · escolha o serviço para ajustar a duração"}</span></div>`;
  }

  function renderResumo() {
    const s = getServico();
    $("#sumServico").textContent = s ? s.nome : "—";
    $("#sumDia").textContent = state.dia ? fmtDiaLongo(fromIso(state.dia)) : "—";
    $("#sumHora").textContent = state.hora || "—";
    $("#sumValor").textContent = s ? brl(s.preco) : "—";
  }

  function renderMeus() {
    const cli = load(LS_CLIENTE, null);
    const meus = agendamentos().filter((a) => cli && a.tel === cli.tel);
    const box = $("#meusAgendamentos");
    box.hidden = !meus.length;
    $("#listaMeus").innerHTML = meus
      .sort((a, b) => (a.dia + a.hora).localeCompare(b.dia + b.hora))
      .map((a) => `<li><span><strong>${DIAS_CURTO[fromIso(a.dia).getDay()]} ${fromIso(a.dia).getDate()}/${fromIso(a.dia).getMonth() + 1} · ${a.hora}</strong><br><span class="muted tiny">${esc(a.servico)}</span></span>
        <button type="button" data-cancel="${a.id}">Cancelar</button></li>`).join("");
  }

  function refreshAgenda() { renderPickServico(); renderPickDia(); renderPickHora(); renderResumo(); renderMeus(); }

  function selectServico(id) {
    state.servico = id;
    // se o horário escolhido não cabe mais com a nova duração, limpa
    if (state.dia && state.hora) {
      const ok = slotsDoDia(state.dia, getServico().duracao).some((x) => x.hora === state.hora && x.livre);
      if (!ok) state.hora = null;
    }
    refreshAgenda();
  }

  $("#pickServico").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (b) selectServico(b.dataset.id);
  });
  $("#pickDia").addEventListener("click", (e) => {
    const b = e.target.closest(".day"); if (!b || b.disabled) return;
    state.dia = b.dataset.dia; state.hora = null; refreshAgenda();
    $("#pickHora").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("#pickHora").addEventListener("click", (e) => {
    const b = e.target.closest(".slot"); if (!b || b.disabled) return;
    state.hora = b.dataset.hora; refreshAgenda();
    if (window.innerWidth <= 920) $(".summary").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  // "Agendar" num card/preço pré-seleciona o serviço
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-servico]"); if (a) selectServico(a.dataset.servico);
  });
  $("#listaMeus").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cancel]"); if (!b) return;
    const lista = agendamentos();
    const ag = lista.find((a) => a.id === b.dataset.cancel);
    if (!ag || !confirm(`Cancelar ${ag.servico} em ${fmtDiaLongo(fromIso(ag.dia))} às ${ag.hora}?`)) return;
    save(LS_AGENDA, lista.filter((a) => a.id !== ag.id));
    if (envioAutomatico()) {
      avisarDono(`❌ *CANCELAMENTO — Palazzo Barber*\n\n👤 ${ag.nome}\n📱 ${maskTel(ag.tel)}\n✂️ ${ag.servico}\n📅 ${fmtDiaLongo(fromIso(ag.dia))}\n🕒 ${ag.hora}`);
      toast("Agendamento cancelado. A barbearia foi avisada.");
      refreshAgenda();
      return;
    }
    abrirWhats(`Olá, Palazzo Barber! Preciso *cancelar* meu agendamento:\n\n✂️ ${ag.servico}\n📅 ${fmtDiaLongo(fromIso(ag.dia))}\n🕒 ${ag.hora}\n👤 ${ag.nome}`);
    refreshAgenda();
  });

  /* ---------- Cadastro + WhatsApp ---------- */
  const inTel = $("#inTel"), inNome = $("#inNome");
  function maskTel(v) {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  inTel.addEventListener("input", () => { inTel.value = maskTel(inTel.value); inTel.removeAttribute("aria-invalid"); });
  inNome.addEventListener("input", () => inNome.removeAttribute("aria-invalid"));

  const cliSalvo = load(LS_CLIENTE, null);
  if (cliSalvo) { inNome.value = cliSalvo.nome; inTel.value = maskTel(cliSalvo.tel); }

  // Envio automático para o WhatsApp do dono (CallMeBot).
  // O cliente não precisa enviar nada: a mensagem chega direto no número da barbearia.
  const envioAutomatico = () => Boolean(CONFIG.callmebotApiKey);
  function avisarDono(texto) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${CONFIG.whatsapp}` +
      `&text=${encodeURIComponent(texto)}&apikey=${encodeURIComponent(CONFIG.callmebotApiKey)}`;
    // no-cors: a resposta não pode ser lida pelo navegador, mas a mensagem é enviada
    return fetch(url, { mode: "no-cors" }).then(() => true, () => false);
  }
  function linkConfirmarCliente(ag) {
    const txt =
      `Olá, ${ag.nome}! Aqui é da *Palazzo Barber* ✂️\n\n` +
      `Seu horário está *confirmado*:\n` +
      `✂️ ${ag.servico}\n📅 ${fmtDiaLongo(fromIso(ag.dia))}\n🕒 ${ag.hora}\n💰 ${brl(ag.preco)}\n\n` +
      `📍 ${CONFIG.endereco}\n\nTe esperamos!`;
    return `https://wa.me/55${ag.tel}?text=${encodeURIComponent(txt)}`;
  }
  function msgDono(ag) {
    return `💈 *NOVO AGENDAMENTO — Palazzo Barber*\n\n` +
      `👤 ${ag.nome}\n📱 ${maskTel(ag.tel)}\n` +
      `✂️ ${ag.servico} (${brl(ag.preco)})\n` +
      `📅 ${fmtDiaLongo(fromIso(ag.dia))}\n🕒 ${ag.hora}\n\n` +
      `👉 Toque para confirmar com o cliente:\n${linkConfirmarCliente(ag)}`;
  }

  function abrirWhats(texto) {
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
    const w = window.open(url, "_blank");
    if (w) w.opener = null;
    else location.href = url; // pop-up bloqueado: abre na mesma aba
  }

  $("#formCadastro").addEventListener("submit", (e) => {
    e.preventDefault();
    const erro = $("#formErro");
    const s = getServico();
    const nome = inNome.value.trim();
    const tel = inTel.value.replace(/\D/g, "");
    let msg = "";
    if (!s) msg = "Escolha o serviço (passo 1).";
    else if (!state.dia) msg = "Escolha o dia (passo 2).";
    else if (!state.hora) msg = "Escolha o horário (passo 3).";
    else if (nome.length < 2) { msg = "Informe seu nome."; inNome.setAttribute("aria-invalid", "true"); inNome.focus(); }
    else if (tel.length < 10) { msg = "Informe um telefone válido com DDD."; inTel.setAttribute("aria-invalid", "true"); inTel.focus(); }
    erro.textContent = msg;
    if (msg) return;

    // horário ainda livre?
    if (!slotsDoDia(state.dia, s.duracao).some((x) => x.hora === state.hora && x.livre)) {
      erro.textContent = "Esse horário acabou de ficar indisponível. Escolha outro.";
      state.hora = null; refreshAgenda(); return;
    }

    save(LS_CLIENTE, { nome, tel });
    const ag = { id: Date.now().toString(36), servico: s.nome, duracao: s.duracao, preco: s.preco, dia: state.dia, hora: state.hora, nome, tel };
    save(LS_AGENDA, [...agendamentos(), ag]);

    if (envioAutomatico()) {
      const btn = e.submitter || $("#formCadastro button[type=submit]");
      btn.disabled = true;
      avisarDono(msgDono(ag)).then((ok) => {
        btn.disabled = false;
        if (!ok) {
          // sem internet / bloqueado: desfaz e avisa
          save(LS_AGENDA, agendamentos().filter((a) => a.id !== ag.id));
          refreshAgenda();
          erro.textContent = "Não foi possível enviar agora. Verifique sua internet e tente de novo.";
          return;
        }
        mostrarSucesso(ag);
      });
    } else {
      abrirWhats(
        `Olá, Palazzo Barber! Gostaria de *agendar um horário*:\n\n` +
        `✂️ Serviço: ${s.nome}\n` +
        `📅 Dia: ${fmtDiaLongo(fromIso(state.dia))}\n` +
        `🕒 Horário: ${state.hora}\n` +
        `💰 Valor: ${brl(s.preco)}\n\n` +
        `👤 Nome: ${nome}\n` +
        `📱 Telefone: ${maskTel(tel)}`
      );
      toast("Agendamento enviado! Finalize a mensagem no WhatsApp.");
    }
    state.hora = null;
    refreshAgenda();
  });

  function mostrarSucesso(ag) {
    $("#okResumo").innerHTML =
      `<strong>${esc(ag.servico)}</strong><br>${fmtDiaLongo(fromIso(ag.dia))} às ${ag.hora}`;
    $("#okTel").textContent = maskTel(ag.tel);
    $("#sucesso").showModal();
  }
  $("#okFechar").addEventListener("click", () => $("#sucesso").close());

  // Texto do botão conforme o modo de envio
  if (envioAutomatico()) {
    $("#btnConfirmar").innerHTML = "Confirmar agendamento";
    $("#notaConfirmar").textContent = "Seu pedido vai direto para a barbearia. Você recebe a confirmação no seu WhatsApp.";
  }

  /* ---------- Rodapé ---------- */
  $("#footerEndereco").textContent = CONFIG.endereco;
  $("#footerEndereco").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.endereco)}`;
  $("#footerInsta").textContent = CONFIG.instagram;
  $("#footerWhats").href = `https://wa.me/${CONFIG.whatsapp}`;
  $("#ano").textContent = new Date().getFullYear();

  /* ---------- Init ---------- */
  renderCortes();
  renderPrecos();
  renderHorarios();
  renderGaleria();
  refreshAgenda();
  statusAgora();
  setInterval(statusAgora, 60000);
  showTab(location.hash.slice(1) || "inicio");
})();
