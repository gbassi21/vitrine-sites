(function () {
  const C = window.CLINIC_DATA;
  if (!C) return;
  document.documentElement.setAttribute('data-edition', C.edition || 'odonto');

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function waUrl(txt) {
    return 'https://wa.me/' + String(C.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(txt);
  }
  function renderMark(s) {
    s = s || 34;
    return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" stroke="rgba(255,255,255,0.14)" stroke-width="1.2"/><path d="M10 30L23 10H27.5L14.5 30H10Z" fill="var(--accent)" fill-opacity="0.92"/><path d="M21 30L28.5 18.5H32L24.5 30H21Z" fill="var(--ink)" fill-opacity="0.9"/><circle cx="29.5" cy="12.5" r="2.2" fill="var(--secondary)"/></svg>`;
  }
  function arrowSvg() {
    return `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function renderRotatingSeal(text) {
    const ringText = (text || `${C.neighborhood} · ${C.cityShort} · HORA MARCADA · `).toUpperCase();
    return `<div class="seal-badge" aria-hidden="true"><svg class="seal-ring" viewBox="0 0 100 100"><defs><path id="sealPath" d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"/></defs><text fill="rgba(248,250,252,0.68)" font-size="7.4" font-weight="700" letter-spacing="2.1"><textPath href="#sealPath">${esc(ringText)}</textPath></text></svg><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:12px;letter-spacing:0.06em;color:var(--accent);">${esc(C.monogram)}</div></div>`;
  }

  const defaultWaMsg = `Olá, equipe da ${C.name}! Vi a página institucional de vocês e gostaria de verificar disponibilidade para uma avaliação.`;
  const tickerRaw = [C.subnicho, C.neighborhood + ' · ' + C.city, ...C.specialties.map((s) => s.title), 'Atendimento Individualizado', 'Hora Marcada'];
  const tickerHalf = tickerRaw.map((i) => `<span class="ticker-item"><span>${esc(i)}</span><span class="ticker-diamond"></span></span>`).join('');
  const accentSet = new Set((C.manifestoAccents || []).map((w) => w.toLowerCase()));
  const manifestoTokens = C.manifesto.split(/\s+/).map((w) => {
    const isAcc = accentSet.has(w.replace(/[.,;:!?—]/g, '').toLowerCase());
    return `<span class="manifesto-word ${isAcc ? 'accent' : ''}">${esc(w)}</span>`;
  }).join(' ');

  document.getElementById('app').innerHTML = `
    <div class="scroll-progress" id="scrollProgress"></div>
    <div class="intro-curtain" id="introCurtain">
      <div style="display:flex;align-items:center;gap:12px;">${renderMark(38)}<span class="font-display" style="font-weight:700;font-size:16px;letter-spacing:-0.02em;">${esc(C.shortName)}</span></div>
      <div class="intro-bar-track"><div class="intro-bar-fill" id="introBar"></div></div>
      <span id="introPct" style="font-size:11px;letter-spacing:0.18em;color:var(--muted);font-weight:600;">0%</span>
    </div>

    <div class="header-wrap">
      <header class="header-pill" id="headerPill">
        <a href="#topo" style="display:flex;align-items:center;gap:11px;">
          ${renderMark(32)}
          <div style="line-height:1.1;">
            <span class="font-display" style="font-weight:700;font-size:14.5px;display:block;color:var(--ink);">${esc(C.shortName)}</span>
            <span style="font-size:11px;color:var(--muted);">${esc(C.neighborhood)} · ${esc(C.cityShort)}</span>
          </div>
        </a>
        <nav class="nav-links">
          <a href="#filosofia">Filosofia Clínica</a>
          <a href="#especialidades">Especialidades</a>
          <a href="#diagnostico">Pré-Avaliação 360°</a>
          <a href="#metodo">Como Atendemos</a>
          <a href="#contato">Localização</a>
        </nav>
        <div style="display:flex;align-items:center;gap:10px;">
          <a href="#diagnostico" class="btn-gold btn-GoldSm"><span>Pré-Avaliação 360°</span></a>
        </div>
      </header>
    </div>

    <div class="frame-gutter" id="topo">
      <section class="hero-shell grain">
        <div class="grid-lines"></div>
        <div class="diag-stripe"></div>
        <div class="ambient-blob" style="width:460px;height:460px;top:-80px;right:8%;background:rgba(var(--accent-rgb),0.22);"></div>
        <div class="ambient-blob" style="width:360px;height:360px;bottom:-90px;left:18%;background:rgba(var(--secondary-rgb),0.14);animation-delay:-7s;"></div>
        <div id="heroCanvasWrap" style="position:absolute;inset:0;z-index:1;pointer-events:auto;"></div>
        <div style="height:88px;"></div>

        <div class="container-f4" style="position:relative;z-index:3;padding-top:36px;padding-bottom:46px;">
          <div style="display:grid;grid-template-columns:1fr;gap:36px;align-items:end;" class="hero-grid">
            <div style="max-width:740px;display:flex;flex-direction:column;gap:24px;">
              <span class="eyebrow">${esc(C.eyebrow)}</span>
              <h1 class="hero-title">${C.heroTitleHtml}</h1>
              <p style="font-size:clamp(1rem,1.25vw,1.15rem);line-height:1.65;color:var(--muted);max-width:590px;margin:0;">${esc(C.heroSubtitle)}</p>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding-top:6px;">
                <a href="#diagnostico" class="btn-gold"><span>Iniciar Pré-Avaliação 360°</span>${arrowSvg()}</a>
                <a href="${waUrl(defaultWaMsg)}" target="_blank" rel="noopener" class="btn-ghost"><span>Falar Direto com a Recepção</span></a>
                ${renderRotatingSeal(C.sealText)}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <div class="glass-card" style="padding:20px 22px;max-width:340px;width:100%;display:flex;align-items:center;gap:16px;">
                <svg width="58" height="58" viewBox="0 0 64 64" style="flex-shrink:0;">
                  <circle cx="32" cy="32" r="25" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5"/>
                  <circle cx="32" cy="32" r="25" fill="none" stroke="var(--accent)" stroke-width="5" stroke-dasharray="118 160" stroke-linecap="round" transform="rotate(-90 32 32)"/>
                  <circle cx="32" cy="32" r="17" fill="none" stroke="var(--secondary)" stroke-width="3.5" stroke-dasharray="68 120" stroke-linecap="round" transform="rotate(40 32 32)"/>
                </svg>
                <div style="display:flex;flex-direction:column;gap:3px;">
                  <span style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent);font-weight:700;">Índice de Reputação</span>
                  <span class="font-display" style="font-size:18px;font-weight:800;color:var(--ink);">${esc(String(C.rating))} / 5.0 no Google</span>
                  <span style="font-size:12px;color:var(--muted);">${esc(C.addressShort)} · ${esc(C.phoneFormatted)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <div class="container-f4" style="padding-top:26px;padding-bottom:16px;">
      <div class="ticker-bar"><div class="ticker-track">${tickerHalf}${tickerHalf}</div></div>
    </div>

    <section class="container-f4 reveal" style="padding-top:24px;padding-bottom:56px;">
      <div class="stats-strip">
        ${C.stats.map((st) => `
          <div class="stat-cell">
            <div class="stat-value" data-count="${esc(st.num)}" data-decimals="${st.decimals || 0}" data-prefix="${esc(st.prefix || '')}" data-suffix="${esc(st.suffix || '')}">
              ${esc(st.prefix || '')}${esc(st.num)}<span>${esc(st.suffix || '')}</span>
            </div>
            <div style="font-size:13px;font-weight:600;color:var(--ink);">${esc(st.label)}</div>
            <div style="font-size:12px;color:var(--subtle);line-height:1.45;">${esc(st.sub)}</div>
          </div>`).join('')}
      </div>
    </section>

    <section id="filosofia" class="container-f4" style="padding-top:64px;padding-bottom:76px;">
      <div style="max-width:1020px;display:flex;flex-direction:column;gap:22px;">
        <span class="eyebrow">Tese & Padrão de Cuidado</span>
        <p class="manifesto-text" id="manifestoBlock">${manifestoTokens}</p>
      </div>
    </section>

    <section class="container-f4 reveal" style="padding-top:20px;padding-bottom:88px;">
      <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:38px;max-width:640px;">
        <span class="eyebrow">Arquitetura Clínica</span>
        <h2 class="section-title">Por que pacientes exigentes escolhem a ${esc(C.shortName)}.</h2>
      </div>
      <div class="bento-grid">
        <article class="spot span-4" style="padding:34px;display:flex;flex-direction:column;justify-content:space-between;gap:28px;">
          <div style="display:flex;flex-direction:column;gap:10px;max-width:540px;">
            <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent);font-weight:700;">01 · Previsibilidade & Longevidade</span>
            <h3 class="font-display" style="font-size:23px;font-weight:700;">${esc(C.bento[0].title)}</h3>
            <p style="font-size:14.5px;line-height:1.65;color:var(--muted);margin:0;">${esc(C.bento[0].desc)}</p>
          </div>
          <div style="background:rgba(7,11,20,0.55);border:1px solid var(--line);border-radius:14px;padding:18px 20px;">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-bottom:10px;">
              <span>Curva de Estabilidade Funcional & Estética</span>
              <span style="color:var(--secondary);font-weight:600;">Protocolo Individualizado vs. Padronizado</span>
            </div>
            <svg viewBox="0 0 520 110" width="100%" height="96" fill="none">
              <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--secondary)" stop-opacity="0.28"/><stop offset="100%" stop-color="var(--secondary)" stop-opacity="0"/></linearGradient></defs>
              <path d="M10 92 Q 150 86, 280 76 T 510 68" stroke="rgba(148,163,184,0.35)" stroke-width="1.8" stroke-dasharray="5 5"/>
              <path d="M10 92 C 130 78, 250 42, 510 16 L 510 104 L 10 104 Z" fill="url(#areaGrad)"/>
              <path d="M10 92 C 130 78, 250 42, 510 16" stroke="var(--secondary)" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="510" cy="16" r="4.5" fill="var(--accent)"/>
            </svg>
          </div>
        </article>

        <article class="spot span-2" style="padding:34px;display:flex;flex-direction:column;justify-content:space-between;gap:24px;">
          <div style="display:flex;flex-direction:column;gap:10px;">
            <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent);font-weight:700;">02 · Tempo Dedicado</span>
            <h3 class="font-display" style="font-size:21px;font-weight:700;">${esc(C.bento[1].title)}</h3>
            <p style="font-size:14px;line-height:1.65;color:var(--muted);margin:0;">${esc(C.bento[1].desc)}</p>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;padding:12px 0;">
            <svg width="132" height="132" viewBox="0 0 140 140" fill="none">
              <circle cx="70" cy="70" r="60" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
              <circle cx="70" cy="70" r="44" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="6 6"/>
              <circle cx="70" cy="70" r="27" stroke="var(--secondary)" stroke-opacity="0.7" stroke-width="1.5"/>
              <circle cx="70" cy="10" r="3.5" fill="var(--accent)"/><circle cx="114" cy="70" r="3.5" fill="var(--secondary)"/>
              <text x="70" y="74" text-anchor="middle" fill="var(--ink)" font-family="Plus Jakarta Sans" font-weight="800" font-size="14">${esc(C.monogram)}</text>
            </svg>
          </div>
        </article>

        <article class="spot span-2" style="padding:34px;display:flex;flex-direction:column;justify-content:space-between;gap:24px;">
          <div style="display:flex;flex-direction:column;gap:10px;">
            <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent);font-weight:700;">03 · Rigor Técnico</span>
            <h3 class="font-display" style="font-size:21px;font-weight:700;">${esc(C.bento[2].title)}</h3>
            <p style="font-size:14px;line-height:1.65;color:var(--muted);margin:0;">${esc(C.bento[2].desc)}</p>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${['Diagnóstico Detalhado', 'Biossegurança & Conforto', 'Acompanhamento Pós'].map((lbl, idx) => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-bottom:5px;"><span>${lbl}</span><span style="color:var(--accent);font-weight:700;">${100 - idx * 3}%</span></div>
                <div style="height:5px;background:rgba(255,255,255,0.07);border-radius:99px;overflow:hidden;"><div style="height:100%;width:${100 - idx * 3}%;background:linear-gradient(90deg,var(--accent),var(--secondary));"></div></div>
              </div>`).join('')}
          </div>
        </article>

        <article class="spot span-4" style="padding:34px;display:flex;flex-direction:column;justify-content:space-between;gap:22px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent);font-weight:700;">04 · Reputação Verificada em ${esc(C.cityShort)}</span>
              <h3 class="font-display" style="font-size:22px;font-weight:700;margin-top:6px;">Relatos consistentes de quem já passou pela clínica</h3>
            </div>
            <div style="background:rgba(var(--accent-rgb),0.12);border:1px solid rgba(var(--accent-rgb),0.3);padding:8px 14px;border-radius:999px;font-size:12.5px;font-weight:700;color:var(--accent-light);">
              Nota ${esc(String(C.rating))} / 5.0 (${esc(String(C.reviewsCount))} avaliações)
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;">
            ${C.testimonials.map((t) => `
              <div style="background:rgba(7,11,20,0.55);border:1px solid var(--line);border-radius:14px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <p style="font-size:13.5px;line-height:1.6;color:var(--ink);margin:0;">“${esc(t.quote)}”</p>
                <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding-top:10px;font-size:11.5px;color:var(--muted);">
                  <span style="font-weight:600;color:var(--accent-light);">${esc(t.author)}</span><span>${esc(t.tag)}</span>
                </div>
              </div>`).join('')}
          </div>
        </article>
      </div>
    </section>

    <section id="especialidades" style="background:var(--bg-band);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:92px 0;">
      <div class="container-f4 reveal">
        <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:44px;">
          <div style="max-width:620px;display:flex;flex-direction:column;gap:14px;">
            <span class="eyebrow">Áreas de Atuação</span>
            <h2 class="section-title">Frentes clínicas conduzidas sob medida.</h2>
          </div>
          <a href="#diagnostico" class="btn-ghost" style="padding:12px 22px;font-size:13px;"><span>Descobrir indicação ideal</span>${arrowSvg()}</a>
        </div>
        <div class="solutions-grid">
          ${C.specialties.map((sp, i) => `
            <article class="solution-card" onclick="window.selectSpecialty(${i})" style="cursor:pointer;">
              <div class="bg-photo" style="background-image:url('${esc(sp.photo)}');"></div>
              <div class="bg-scrim"></div>
              <div class="sol-content" style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:12px;font-weight:700;letter-spacing:0.16em;color:var(--accent);">0${i + 1}</span>
                <span style="font-size:11.5px;color:var(--muted);border:1px solid rgba(255,255,255,0.12);padding:5px 12px;border-radius:999px;">${esc(sp.badge)}</span>
              </div>
              <div class="sol-content" style="display:flex;flex-direction:column;gap:10px;margin-top:64px;">
                <h3 class="font-display" style="font-size:24px;font-weight:700;color:var(--ink);">${esc(sp.title)}</h3>
                <p style="font-size:14px;line-height:1.65;color:var(--muted);margin:0;max-width:480px;">${esc(sp.desc)}</p>
                <div style="padding-top:10px;display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--accent-light);"><span>Selecionar na Pré-Avaliação 360°</span>${arrowSvg()}</div>
              </div>
            </article>`).join('')}
        </div>
      </div>
    </section>

    <section id="diagnostico" class="container-f4 reveal" style="padding-top:96px;padding-bottom:92px;">
      <div style="display:flex;flex-direction:column;gap:14px;max-width:680px;margin-bottom:44px;">
        <span class="eyebrow">Triagem Inteligente</span>
        <h2 class="section-title">Pré-Avaliação 360° em 30 segundos.</h2>
        <p style="font-size:15px;line-height:1.65;color:var(--muted);margin:0;">Configure abaixo sua necessidade principal e disponibilidade. Geramos o resumo estruturado do seu caso para nossa equipe preparar seu atendimento.</p>
      </div>
      <div style="display:grid;grid-template-columns:1fr;gap:24px;" class="diag-split">
        <div class="spot" style="padding:32px;display:flex;flex-direction:column;gap:26px;">
          <div>
            <label style="display:block;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--accent);margin-bottom:12px;">1. Qual é o seu foco principal neste momento?</label>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;" id="diagSpecialties">
              ${C.specialties.map((sp, idx) => `<button type="button" class="pill-choice ${idx === 0 ? 'active' : ''}" data-idx="${idx}" onclick="window.selectSpecialty(${idx})">${esc(sp.title)}</button>`).join('')}
            </div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <label for="urgencyRange" style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--accent);">2. Momento & Prioridade de Agenda</label>
              <span id="urgencyLabel" style="font-size:13px;font-weight:700;color:var(--ink);">Planejamento para as próximas semanas</span>
            </div>
            <input id="urgencyRange" type="range" min="0" max="3" step="1" value="1" class="range-f4" style="--pct:33%;" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--subtle);margin-top:7px;"><span>Prevenção</span><span>Planejamento</span><span>Prioridade</span><span>Urgência / Dor</span></div>
          </div>
          <div>
            <label style="display:block;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--accent);margin-bottom:12px;">3. Melhor janela de horário em ${esc(C.neighborhood)}</label>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;" id="diagShifts">
              <button type="button" class="pill-choice active" data-shift="Manhã (08h às 12h)" onclick="window.selectShift(this)">Manhã · 08h–12h</button>
              <button type="button" class="pill-choice" data-shift="Tarde (13h às 17h)" onclick="window.selectShift(this)">Tarde · 13h–17h</button>
              <button type="button" class="pill-choice" data-shift="Final da tarde (após 17h)" onclick="window.selectShift(this)">Após 17h</button>
            </div>
          </div>
        </div>

        <div style="background:#080D19;border:1px solid rgba(var(--accent-rgb),0.28);border-radius:20px;padding:34px;display:flex;flex-direction:column;justify-content:space-between;gap:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line);padding-bottom:20px;">
            <div>
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:var(--secondary);font-weight:700;">Protocolo Recomendado</span>
              <h3 class="font-display" id="outTitle" style="font-size:22px;font-weight:800;margin-top:5px;">${esc(C.specialties[0].title)}</h3>
            </div>
            <svg width="68" height="68" viewBox="0 0 72 72" style="flex-shrink:0;">
              <circle cx="36" cy="36" r="29" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5"/>
              <circle id="outGauge" cx="36" cy="36" r="29" fill="none" stroke="var(--accent)" stroke-width="5" stroke-dasharray="145 185" stroke-linecap="round" transform="rotate(-90 36 36)" style="transition:stroke-dasharray 0.4s ease;"/>
              <text x="36" y="40" text-anchor="middle" fill="var(--ink)" font-family="Plus Jakarta Sans" font-size="13" font-weight="800">1:1</text>
            </svg>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;">
            <div style="background:rgba(255,255,255,0.025);border:1px solid var(--line);border-radius:12px;padding:14px;">
              <span style="font-size:11px;color:var(--subtle);display:block;">Formato da 1ª Sessão</span>
              <strong id="outFormat" style="font-size:14px;color:var(--ink);display:block;margin-top:4px;">Avaliação Clínica + Plano Guiado</strong>
            </div>
            <div style="background:rgba(255,255,255,0.025);border:1px solid var(--line);border-radius:12px;padding:14px;">
              <span style="font-size:11px;color:var(--subtle);display:block;">Unidade de Atendimento</span>
              <strong style="font-size:14px;color:var(--ink);display:block;margin-top:4px;">${esc(C.neighborhood)} · ${esc(C.cityShort)}</strong>
            </div>
          </div>
          <p id="outSummary" style="font-size:13.5px;line-height:1.65;color:var(--muted);margin:0;background:rgba(255,255,255,0.02);padding:14px 16px;border-radius:12px;border-left:2px solid var(--accent);"></p>
          <a id="outWaBtn" href="#" target="_blank" rel="noopener" class="btn-gold" style="width:100%;padding:17px 24px;font-size:14.5px;"><span>Enviar Pré-Avaliação para o WhatsApp da Clínica</span>${arrowSvg()}</a>
        </div>
      </div>
    </section>

    <section id="metodo" class="container-f4 reveal" style="padding-top:40px;padding-bottom:96px;">
      <div style="display:grid;grid-template-columns:1fr;gap:48px;" class="method-split">
        <div>
          <div style="position:sticky;top:110px;display:flex;flex-direction:column;gap:16px;max-width:440px;">
            <span class="eyebrow">Jornada do Paciente</span>
            <h2 class="section-title">Clareza em cada etapa, do diagnóstico à alta.</h2>
            <p style="font-size:15px;line-height:1.65;color:var(--muted);margin:0;">Sem pressa de consultório de volume e sem tratamentos padronizados. Cada conduta é documentada e alinhada com você antes de começar.</p>
          </div>
        </div>
        <div class="process-wrap" id="processSection">
          <div class="process-track"><div class="process-fill" id="processFill"></div></div>
          <div style="display:flex;flex-direction:column;gap:36px;">
            ${C.steps.map((step, idx) => `
              <div style="position:relative;" class="spot">
                <div style="padding:26px 28px;">
                  <span style="font-size:11px;font-weight:700;letter-spacing:0.15em;color:var(--accent);">ETAPA 0${idx + 1}</span>
                  <h3 class="font-display" style="font-size:20px;font-weight:700;margin-top:6px;margin-bottom:8px;">${esc(step.title)}</h3>
                  <p style="font-size:14px;line-height:1.65;color:var(--muted);margin:0;">${esc(step.desc)}</p>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <section id="contato" class="container-f4 reveal" style="padding-bottom:64px;">
      <div class="border-beam" style="padding:44px 34px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px;">
          <div style="max-width:620px;display:flex;flex-direction:column;gap:12px;">
            <span class="eyebrow">Agendamento Direto · ${esc(C.neighborhood)}</span>
            <h2 class="section-title" style="font-size:clamp(1.7rem,3vw,2.6rem);">Converse diretamente com a equipe da ${esc(C.shortName)}.</h2>
            <p style="font-size:14.5px;color:var(--muted);line-height:1.65;margin:0;">${esc(C.addressFull)} — ${esc(C.city)}<br/>Atendimento direto via WhatsApp: <strong style="color:var(--ink);">${esc(C.phoneFormatted)}</strong></p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a href="${waUrl(defaultWaMsg)}" target="_blank" rel="noopener" class="btn-gold"><span>Agendar Horário via WhatsApp</span>${arrowSvg()}</a>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.name + ' ' + C.addressFull + ' ' + C.city)}" target="_blank" rel="noopener" class="btn-ghost"><span>Traçar Rota no Google Maps</span></a>
          </div>
        </div>
      </div>
    </section>

    <div class="frame-gutter" style="padding-bottom:14px;">
      <footer class="footer-shell grain">
        <div class="diag-stripe" style="opacity:0.5;"></div>
        <div class="container-f4" style="padding-top:56px;padding-bottom:28px;position:relative;z-index:2;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:36px;padding-bottom:44px;border-bottom:1px solid var(--line);">
            <div style="max-width:380px;display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;gap:12px;">${renderMark(34)}<span class="font-display" style="font-weight:800;font-size:17px;">${esc(C.name)}</span></div>
              <p style="font-size:13.5px;line-height:1.65;color:var(--muted);margin:0;">${esc(C.heroSubtitle)}</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:52px;font-size:13.5px;">
              <div style="display:flex;flex-direction:column;gap:10px;">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);">Navegação</span>
                <a href="#filosofia" style="color:var(--muted);">Filosofia Clínica</a>
                <a href="#especialidades" style="color:var(--muted);">Especialidades</a>
                <a href="#diagnostico" style="color:var(--muted);">Pré-Avaliação 360°</a>
                <a href="#metodo" style="color:var(--muted);">Jornada do Paciente</a>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);">Unidade ${esc(C.neighborhood)}</span>
                <span style="color:var(--muted);max-width:260px;">${esc(C.addressFull)}</span>
                <span style="color:var(--muted);">${esc(C.city)}</span>
                <a href="${waUrl(defaultWaMsg)}" target="_blank" rel="noopener" style="color:var(--ink);font-weight:600;">${esc(C.phoneFormatted)}</a>
              </div>
            </div>
          </div>
          <div style="padding-top:26px;padding-bottom:12px;overflow:hidden;"><div class="footer-watermark">${esc(C.watermark || C.shortName.toUpperCase())}</div></div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:12px;color:var(--subtle);padding-top:12px;">
            <span>© 2026 ${esc(C.name)}. Todos os direitos reservados.</span>
            <span>${esc(C.neighborhood)} · ${esc(C.city)}</span>
          </div>
        </div>
      </footer>
    </div>

    <a href="${waUrl(defaultWaMsg)}" target="_blank" rel="noopener" class="floating-wa" aria-label="Atendimento via WhatsApp">
      <span class="pulse-dot"></span><span>Recepção Online · ${esc(C.phoneFormatted)}</span>
    </a>
  `;

  const styleExtra = document.createElement('style');
  styleExtra.textContent = `@media (min-width: 980px) { .hero-grid { grid-template-columns: 1.35fr 0.65fr !important; } .diag-split { grid-template-columns: 1.05fr 0.95fr !important; } .method-split { grid-template-columns: 0.85fr 1.15fr !important; } }`;
  document.head.appendChild(styleExtra);

  let selectedSpecIdx = 0, selectedUrgencyIdx = 1, selectedShift = 'Manhã (08h às 12h)';
  const urgencyLabels = ['Check-up preventivo & manutenção', 'Planejamento para as próximas semanas', 'Prioridade para os próximos dias', 'Sensibilidade / desconforto — encaixe prioritário'];
  const urgencyGauges = ['115 185', '142 185', '162 185', '178 185'];

  function updateDiagnosticOutput() {
    const sp = C.specialties[selectedSpecIdx] || C.specialties[0];
    const urgText = urgencyLabels[selectedUrgencyIdx];
    document.getElementById('outTitle').textContent = sp.title;
    document.getElementById('urgencyLabel').textContent = urgText;
    document.getElementById('outGauge').setAttribute('stroke-dasharray', urgencyGauges[selectedUrgencyIdx]);
    document.getElementById('outFormat').textContent = selectedUrgencyIdx === 3 ? 'Avaliação Prioritária de Alívio' : sp.badge + ' · Individual';
    document.getElementById('outSummary').textContent = `Interesse em ${sp.title} (${urgText.toLowerCase()}), com preferência pelo período da ${selectedShift.toLowerCase()} na unidade ${C.neighborhood}.`;
    const msg = `Olá, equipe da ${C.name}! Fiz a Pré-Avaliação 360° no site:\n• Especialidade: ${sp.title}\n• Momento: ${urgText}\n• Período de preferência: ${selectedShift}\n\nGostaria de verificar o próximo horário disponível.`;
    document.getElementById('outWaBtn').href = waUrl(msg);
  }
  window.selectSpecialty = function (idx) {
    selectedSpecIdx = idx;
    document.querySelectorAll('#diagSpecialties .pill-choice').forEach((btn) => btn.classList.toggle('active', Number(btn.dataset.idx) === idx));
    updateDiagnosticOutput();
    if (window.event && window.event.currentTarget && window.event.currentTarget.classList.contains('solution-card')) {
      document.getElementById('diagnostico').scrollIntoView({ behavior: 'smooth' });
    }
  };
  window.selectShift = function (btn) {
    selectedShift = btn.dataset.shift;
    document.querySelectorAll('#diagShifts .pill-choice').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    updateDiagnosticOutput();
  };
  const rangeEl = document.getElementById('urgencyRange');
  rangeEl.addEventListener('input', (e) => {
    selectedUrgencyIdx = Number(e.target.value);
    rangeEl.style.setProperty('--pct', (selectedUrgencyIdx / 3) * 100 + '%');
    updateDiagnosticOutput();
  });
  updateDiagnosticOutput();

  document.querySelectorAll('.spot').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - r.left + 'px');
      card.style.setProperty('--y', e.clientY - r.top + 'px');
    });
  });

  const counted = new WeakSet();
  function animateCounter(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '';
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / 1200);
      const val = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
      el.innerHTML = `${esc(prefix)}${val}<span>${esc(suffix)}</span>`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in-view');
        en.target.querySelectorAll('[data-count]').forEach(animateCounter);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  const headerPill = document.getElementById('headerPill');
  const progressBar = document.getElementById('scrollProgress');
  const manifestoEl = document.getElementById('manifestoBlock');
  const manifestoWords = Array.from(manifestoEl.querySelectorAll('.manifesto-word'));
  const processSec = document.getElementById('processSection');
  const processFill = document.getElementById('processFill');

  function onScrollUpdate() {
    const sy = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.transform = `scaleX(${Math.min(1, sy / maxScroll)})`;
    headerPill.classList.toggle('scrolled', sy > 140);
    const vh = window.innerHeight;
    const mRect = manifestoEl.getBoundingClientRect();
    const litCount = Math.floor(Math.max(0, Math.min(1, (vh * 0.82 - mRect.top) / Math.max(1, mRect.height + vh * 0.38))) * manifestoWords.length);
    manifestoWords.forEach((w, idx) => w.classList.toggle('lit', idx <= litCount));
    const pRect = processSec.getBoundingClientRect();
    processFill.style.transform = `scaleY(${Math.max(0.12, Math.min(1, (vh * 0.72 - pRect.top) / Math.max(1, pRect.height)))})`;
  }
  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  onScrollUpdate();

  if (window.Lenis && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  function initHero3D() {
    const wrap = document.getElementById('heroCanvasWrap');
    if (!window.THREE || !wrap) return;
    const THREE = window.THREE;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, wrap.clientWidth / wrap.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 6.2);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    wrap.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.position.x = window.innerWidth > 980 ? 1.55 : 0;
    scene.add(group);

    const st = getComputedStyle(document.documentElement);
    const accentHex = st.getPropertyValue('--accent').trim() || '#C9A86A';
    const secondaryHex = st.getPropertyValue('--secondary').trim() || '#10B981';

    const N = 2200, R = 1.72, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.3999632;
      const sc = C.edition === 'estetica' ? 1 + 0.06 * Math.sin(y * 5) : C.edition === 'fisio' ? 1 + 0.05 * Math.cos(th * 2) : 1;
      pos[i * 3] = Math.cos(th) * rad * R * sc;
      pos[i * 3 + 1] = y * R;
      pos[i * 3 + 2] = Math.sin(th) * rad * R * sc;
    }
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    group.add(new THREE.Points(ptGeo, new THREE.PointsMaterial({ color: new THREE.Color(accentHex), size: 0.024, transparent: true, opacity: 0.58 })));

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.005, 8, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(accentHex), transparent: true, opacity: 0.34 }));
    ring1.rotation.set(1.12, 0.35, 0.2);
    group.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.34, 0.004, 8, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(secondaryHex), transparent: true, opacity: 0.28 }));
    ring2.rotation.set(-0.85, -0.45, 0.5);
    group.add(ring2);

    const pulses = [];
    for (let a = 0; a < 5; a++) {
      const p1 = new THREE.Vector3().setFromSphericalCoords(R, 0.7 + a * 0.38, a * 1.25);
      const p2 = new THREE.Vector3().setFromSphericalCoords(R, 1.8 - a * 0.22, a * 1.25 + 1.6);
      const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.32);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(44)), new THREE.LineBasicMaterial({ color: new THREE.Color(accentHex), transparent: true, opacity: 0.38 })));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      group.add(dot);
      pulses.push({ curve, dot, offset: a * 0.2, speed: 0.0024 + a * 0.0004 });
    }

    let tx = 0, ty = 0, clock = 0;
    window.addEventListener('pointermove', (e) => { ty = ((e.clientX / window.innerWidth) - 0.5) * 0.55; tx = ((e.clientY / window.innerHeight) - 0.5) * 0.35; });
    window.addEventListener('resize', () => {
      if (!wrap.clientWidth) return;
      camera.aspect = wrap.clientWidth / wrap.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(wrap.clientWidth, wrap.clientHeight);
      group.position.x = window.innerWidth > 980 ? 1.55 : 0;
    });

    (function animate() {
      requestAnimationFrame(animate);
      clock += 0.0035;
      group.rotation.y += (clock + ty - group.rotation.y) * 0.05;
      group.rotation.x += (tx - group.rotation.x) * 0.05;
      ring1.rotation.z += 0.0018;
      ring2.rotation.z -= 0.0014;
      pulses.forEach((pl) => { pl.offset = (pl.offset + pl.speed) % 1; pl.dot.position.copy(pl.curve.getPoint(pl.offset)); });
      renderer.render(scene, camera);
    })();
  }

  const curtain = document.getElementById('introCurtain'), bar = document.getElementById('introBar'), pct = document.getElementById('introPct');
  let prog = 0;
  const timer = setInterval(() => { prog = Math.min(92, prog + 23); bar.style.width = prog + '%'; pct.textContent = prog + '%'; }, 70);
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 450))]).then(() => {
    clearInterval(timer); bar.style.width = '100%'; pct.textContent = '100%'; initHero3D();
    setTimeout(() => curtain.classList.add('lifted'), 180);
  });
})();
