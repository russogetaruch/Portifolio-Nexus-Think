/* ==========================================================
   NEXUS THINK — interações do site
   ========================================================== */
(() => {
  "use strict";

  // 👉 Troque pelo WhatsApp oficial da Nexus Think (somente números, com DDI + DDD)
  const WHATSAPP_NUMBER = "5500000000000";
  const DEFAULT_MSG = "Olá, Nexus Think! Vim pelo site e quero conhecer as soluções inteligentes de vocês.";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const waLink = (text) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  // ---------- Ano no rodapé ----------
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Links de WhatsApp ----------
  ["#whatsDirect", "#floatWhats"].forEach((id) => {
    const el = $(id);
    if (el) el.href = waLink(DEFAULT_MSG);
  });

  // ---------- Navbar: scroll + menu mobile ----------
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$("a", links).forEach((a) => a.addEventListener("click", closeMenu));

  // ---------- Reveal on scroll ----------
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = $$(".reveal", entry.target.parentElement);
          const delay = Math.min(siblings.indexOf(entry.target), 6) * 80;
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // ---------- Spotlight nos cards ----------
  $$(".card, .project, .founder").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // ---------- Filtro de projetos ----------
  const filters = $$(".filter");
  const projects = $$("#projectsGrid .project");
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.toggle("is-active", b === btn));
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const cats = (p.dataset.cat || "").split(" ");
        const show = f === "all" || cats.includes(f);
        p.classList.toggle("is-hidden", !show);
        if (show) p.classList.add("is-visible");
      });
    })
  );

  // ---------- Canvas: rede neural "Nexus" ----------
  const canvas = $("#nexusCanvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, nodes = [], rafId = null, running = true;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 16000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    };

    const LINK = 140;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = dx * dx + dy * dy;
          if (dist < LINK * LINK) {
            const alpha = 1 - Math.sqrt(dist) / LINK;
            ctx.strokeStyle = `rgba(91, 192, 240, ${alpha * 0.28})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const mdx = a.x - mouse.x, mdy = a.y - mouse.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 180) {
          ctx.strokeStyle = `rgba(159, 220, 255, ${(1 - md / 180) * 0.5})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(201, 214, 227, 0.85)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) rafId = requestAnimationFrame(draw);
    };

    resize();
    if (prefersReduced) { running = false; draw(); }
    else draw();

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
    canvas.parentElement.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });

    // Pausa a animação quando o hero sai da tela (economia de CPU/bateria)
    if ("IntersectionObserver" in window && !prefersReduced) {
      new IntersectionObserver(([entry]) => {
        running = entry.isIntersecting;
        if (running && !rafId) draw();
        if (!running && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      }).observe(canvas);
    }
  }

  // ---------- Simulação de chat do agente ----------
  const chat = $("#chat");
  const status = $("#typingStatus");
  const script = [
    { from: "in", text: "Oi! Vi o status de vocês. Como funciona? 👀" },
    { from: "out", text: "Olá! Que bom ter você aqui 🚀 Você já tem um site/sistema hoje ou quer estruturar um atendimento automático do zero?" },
    { from: "in", text: "Tenho uma clínica e perco muito paciente por demorar a responder." },
    { from: "out", text: "Entendi! Nosso agente responde em segundos, 24/7, tira dúvidas e já agenda a consulta direto na sua agenda." },
    { from: "in", text: "Nossa, isso resolveria. Dá pra ver funcionando?" },
    { from: "out", text: "Claro! ✅ Reservei uma demonstração com a diretoria amanhã às 10h. Te envio o link por aqui." },
  ];

  const time = () =>
    new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  const addMsg = (m) => {
    const el = document.createElement("div");
    el.className = `msg msg--${m.from}`;
    el.textContent = m.text;
    const t = document.createElement("small");
    t.textContent = m.from === "out" ? `${time()} ✓✓` : time();
    el.appendChild(t);
    chat.appendChild(el);
    while (chat.children.length > 7) chat.firstElementChild.remove();
  };

  const typing = () => {
    const el = document.createElement("div");
    el.className = "msg msg--out msg--typing";
    for (let i = 0; i < 3; i++) el.appendChild(document.createElement("i"));
    chat.appendChild(el);
    return el;
  };

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const runChat = async () => {
    try {
      while (true) {
        chat.replaceChildren();
        for (const m of script) {
          if (m.from === "out") {
            status.textContent = "digitando…";
            const t = typing();
            await wait(1300);
            t.remove();
            status.textContent = "online";
          } else {
            await wait(900);
          }
          addMsg(m);
          await wait(1100);
        }
        await wait(4000);
      }
    } catch (err) {
      console.warn("[NexusThink] chat demo parado:", err);
    }
  };

  if (chat && status) {
    if ("IntersectionObserver" in window) {
      const chatIO = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { runChat(); chatIO.disconnect(); }
      }, { threshold: 0.3 });
      chatIO.observe(chat);
    } else {
      runChat();
    }
  }

  // ---------- Formulário → WhatsApp ----------
  const form = $("#contactForm");
  const errorEl = $("#formError");
  const sanitize = (val, max, allowNewlines = false) => {
    const pattern = allowNewlines ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
    return String(val || "").replace(pattern, "").trim().slice(0, max);
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const nome = sanitize(data.get("nome"), 80);
      const empresa = sanitize(data.get("empresa"), 80);
      const interesse = sanitize(data.get("interesse"), 80);
      const mensagem = sanitize(data.get("mensagem"), 600, true);

      if (nome.length < 2) { errorEl.textContent = "Informe seu nome."; return; }
      if (!interesse) { errorEl.textContent = "Selecione o seu interesse."; return; }
      errorEl.textContent = "";

      const text = [
        "Olá, Nexus Think! 👋",
        `*Nome:* ${nome}`,
        empresa && `*Empresa:* ${empresa}`,
        `*Interesse:* ${interesse}`,
        mensagem && `*Mensagem:* ${mensagem}`,
      ].filter(Boolean).join("\n");

      const win = window.open(waLink(text), "_blank", "noopener,noreferrer");
      if (win) win.opener = null;
      else window.location.href = waLink(text);
      form.reset();
    });
  }
})();
