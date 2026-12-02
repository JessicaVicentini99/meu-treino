'use strict';

/* ================================================================ dados */
const KEY = 'meu-treino-v1';
const KEY_CFG = 'meu-treino-config';
const T = window.TREINOS;
const S = carregar(KEY, null) || { sessions: [], active: null, rest: null };
if (!Array.isArray(S.sessions)) S.sessions = [];
let cfg = carregar(KEY_CFG, {}); // tema, modo, estilo

function carregar(k, padrao) {
  try { const d = JSON.parse(localStorage.getItem(k)); return d ?? padrao; } catch (e) { return padrao; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
function salvarCfg() { localStorage.setItem(KEY_CFG, JSON.stringify(cfg)); }

const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICONES[n] || ''}</svg>`;
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const workout = id => T.find(w => w.id === id);
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const fmtW = n => (n == null ? '' : String(Math.round(n * 100) / 100).replace('.', ','));
// imagem do exercício: primeiro quadro do vídeo (vertical) ou, sem vídeo, a foto recortada do print
const thumb = k => {
  const v = EXS[k] && EXS[k].v;
  return v ? `https://i.ytimg.com/vi/${encodeURIComponent(v)}/frame0.jpg` : `imagens/${k}.jpg`;
};
const imgEx = k => `<img src="${thumb(k)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
// vídeo no topo do cartão: caixa horizontal branca com o vídeo vertical no meio; tocar toca ali mesmo
const capa = k => {
  const v = EXS[k] && EXS[k].v;
  return v
    ? `<button class="ex-video" data-play="${v}" aria-label="Tocar vídeo do exercício">${imgEx(k)}<span class="capa-play">${ic('play')}</span></button>`
    : `<div class="ex-video">${imgEx(k)}</div>`;
};
const iframeVideo = (v, titulo) => `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}?autoplay=1&mute=1&playsinline=1&rel=0&loop=1&playlist=${encodeURIComponent(v)}"
  title="${titulo}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
const selo = w => (/\d+$/.test(w.nome) ? w.nome.match(/\d+$/)[0] : w.id === 'abd' ? 'AB' : ic('haltere'));

// o mesmo exercício em treinos diferentes (ex: cadeira extensora) vira um só no histórico
const EXS = {};
T.forEach(w => w.ex.forEach(e => { e.k = slug(e.n); if (!EXS[e.k]) EXS[e.k] = e; }));

/* ================================================================ temas (os mesmos do app de Gastos) */
const TEMAS = {
  rosa: ['Rosa', '#FF4F9A', '#FF9BC8'],
  roxo: ['Roxo', '#7A4DFF', '#C77DFF'],
  laranja: ['Laranja', '#FF6A3D', '#FFB547'],
  azul: ['Azul', '#2F6BFF', '#38D0FF'],
  por: ['Pôr do sol', '#FF4F9A', '#FFB547'],
  galaxia: ['Galáxia', '#7A4DFF', '#38D0FF'],
  pessego: ['Pêssego', '#FF40C8', '#FF6B6B'],
  magenta: ['Magenta', '#B62AD0', '#F0129E'],
  neon: ['Neon', '#E040FB', '#2D3BFF'],
  chiclete: ['Chiclete', '#E6409C', '#F68BC4'],
  menta: ['Menta', '#8BF07A', '#2EE6D3', 'claro'],
  tropical: ['Tropical', '#F5D93A', '#FF7A6B', 'claro'],
};
function aplicarTema() {
  const t = TEMAS[cfg.tema] || TEMAS.rosa;
  const r = document.documentElement;
  r.style.setProperty('--g1', t[1]);
  r.style.setProperty('--g2', t[2]);
  r.style.setProperty('--on-grad', t[3] === 'claro' ? '#17171D' : '#fff');
  r.classList.toggle('glass', (cfg.estilo || 'glass') === 'glass');
  const claro = (cfg.modo || 'claro') === 'claro';
  r.classList.toggle('claro', claro);
  const meta = (n, v) => { const m = document.querySelector(`meta[name="${n}"]`); if (m) m.content = v; };
  meta('theme-color', claro ? '#FBF1F3' : '#0E0D14');
  meta('color-scheme', claro ? 'light' : 'dark');
}

/* ================================================================ datas */
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const fmtDate = ts => { const d = new Date(ts); return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()].slice(0, 3)}`; };
function diasAtras(ts) {
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(ts); b.setHours(0, 0, 0, 0);
  return Math.round((a - b) / 864e5);
}
const ago = ts => { const d = diasAtras(ts); return d === 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`; };
function dur(ms) {
  const m = Math.max(0, Math.floor(ms / 60000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
}
const relogio = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* ================================================================ consultas */
const doneSets = e => (e?.sets || []).filter(s => s.d);

function lastFor(k, exceptId) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    const s = S.sessions[i];
    if (s.id === exceptId) continue;
    const e = s.entries[k];
    if (e && doneSets(e).length) return { at: s.start, sets: doneSets(e), note: e.note };
  }
  return null;
}
function lastSessionOf(wid) {
  for (let i = S.sessions.length - 1; i >= 0; i--) if (S.sessions[i].wid === wid) return S.sessions[i];
  return null;
}
function setsText(sets, ex) {
  const seg = ex?.u === 's';
  return sets.map(s => {
    const r = s.r !== '' && s.r != null ? s.r + (seg ? 's' : '') : '?';
    return s.w !== '' && s.w != null ? `${fmtW(num(s.w))}kg × ${r}` : `${r}${seg ? '' : ' reps'}`;
  }).join('  ·  ');
}
function targetReps(ex, i) {
  const parts = ex.r.split('-');
  if (parts.length === ex.s && parts.length > 2) return parts[i]; // "12-12-10-8"
  const m = ex.r.match(/\d+/g);
  return m ? m[m.length - 1] : '';
}
function sessionStats(s) {
  let sets = 0, vol = 0;
  Object.values(s.entries).forEach(e => doneSets(e).forEach(x => {
    sets++;
    const w = num(x.w), r = num(x.r);
    if (w && r) vol += w * r;
  }));
  return { sets, vol: Math.round(vol) };
}
function historyOf(k) {
  return S.sessions.filter(s => s.entries[k] && doneSets(s.entries[k]).length).map(s => {
    const sets = doneSets(s.entries[k]);
    const ws = sets.map(x => num(x.w)).filter(x => x != null);
    return { s, sets, max: ws.length ? Math.max(...ws) : null, note: s.entries[k].note };
  });
}
function bestOf(k) {
  const ws = historyOf(k).map(h => h.max).filter(x => x != null);
  return ws.length ? Math.max(...ws) : null;
}
// sequência = semanas seguidas com pelo menos 1 treino
function semanasSeguidas() {
  if (!S.sessions.length) return 0;
  const semana = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); };
  const set = new Set(S.sessions.map(s => semana(s.start)));
  let w = semana(Date.now()), n = 0;
  if (!set.has(w)) w -= 7 * 864e5; // semana atual ainda pode não ter treino
  while (set.has(w)) { n++; w -= 7 * 864e5; }
  return n;
}

/* ================================================================ navegação */
const app = document.getElementById('app');
const nav = document.querySelector('#nav .nav-in');
const ABAS = [['', 'Treinos', 'haltere'], ['historico', 'Histórico', 'calendario'], ['progresso', 'Evolução', 'grafico'], ['ajustes', 'Ajustes', 'ajustes']];

function route() {
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
  let aba = '';
  document.getElementById('nav').classList.toggle('escondida', p === 'treino');
  if (p === 'treino') viewActive();
  else if (p === 'ficha') viewFicha(a);
  else if (p === 'historico') { aba = 'historico'; viewHistory(); }
  else if (p === 'sessao') { aba = 'historico'; viewSession(a); }
  else if (p === 'progresso') { aba = 'progresso'; viewProgressList(); }
  else if (p === 'exercicio') { aba = 'progresso'; viewExercise(a); }
  else if (p === 'ajustes') { aba = 'ajustes'; viewSettings(); }
  else viewHome();
  nav.innerHTML = ABAS.map(([h, rot, i]) =>
    `<a href="#/${h}" class="${aba === h ? 'on' : ''}">${ic(aba === h && ICONES[i + '-on'] ? i + '-on' : i)}${rot}</a>`).join('');
  tickRest();
}

// confirmação feita no próprio app (o confirm() do navegador é bloqueado em alguns apps instalados)
function perguntar(titulo, texto, sim, perigo = false, nao = 'Cancelar') {
  return new Promise(resolve => {
    const fundo = document.createElement('div');
    fundo.className = 'dialogo-fundo';
    fundo.innerHTML = `
      <div class="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t">
        <h2 id="dlg-t">${esc(titulo)}</h2>
        ${texto ? `<p>${esc(texto)}</p>` : ''}
        <button class="btn cheio ${perigo ? 'perigo-cheio' : 'grad'}" data-r="1">${esc(sim)}</button>
        <button class="btn cheio sec" data-r="0">${esc(nao)}</button>
      </div>`;
    const fim = r => { fundo.remove(); document.removeEventListener('keydown', tecla); resolve(r); };
    const tecla = e => { if (e.key === 'Escape') fim(false); };
    fundo.onclick = e => {
      const b = e.target.closest('[data-r]');
      if (b) fim(b.dataset.r === '1');
      else if (!e.target.closest('.dialogo')) fim(false);
    };
    document.addEventListener('keydown', tecla);
    document.body.appendChild(fundo);
    fundo.querySelector('[data-r="1"]').focus();
  });
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ================================================================ início */
function viewHome() {
  const act = S.active;
  let next = null, oldest = Infinity;
  T.filter(w => w.id !== 'mob').forEach(w => {
    const l = lastSessionOf(w.id);
    const t = l ? l.start : 0;
    if (t < oldest) { oldest = t; next = workout(w.id); }
  });
  const semana = S.sessions.filter(s => diasAtras(s.start) < 7).length;

  let hero;
  if (act) {
    const w = workout(act.wid);
    const tot = Object.values(act.entries).reduce((n, e) => n + e.sets.length, 0);
    const feitas = Object.values(act.entries).reduce((n, e) => n + doneSets(e).length, 0);
    hero = `
      <div class="hero grad">
        <div class="rot">${ic('timer')} Em andamento · ${dur(Date.now() - act.start)}</div>
        <h2>${esc(w.nome)}</h2>
        <p>${esc(w.sub)} · ${feitas} de ${tot} séries</p>
        <a class="btn-claro" href="#/treino">${ic('play')} Continuar</a>
      </div>`;
  } else {
    const l = lastSessionOf(next.id);
    hero = `
      <div class="hero grad">
        <div class="rot">${ic('fogo')} Sugerido pra hoje</div>
        <h2>${esc(next.nome)}</h2>
        <p>${esc(next.sub)} · ${next.ex.length} exercícios${l ? ' · último ' + ago(l.start) : ''}</p>
        <div class="hero-acoes">
          <button class="btn-claro" data-start="${next.id}">${ic('play')} Começar treino</button>
          <a class="btn-vidro" href="#/ficha/${next.id}">Ver ficha</a>
        </div>
      </div>`;
  }

  app.innerHTML = `
    <div class="ola"><h1>Meus treinos</h1></div>
    ${hero}
    <div class="metricas">
      <div class="metrica"><b class="gtext">${semana}</b><span>treinos em 7 dias</span></div>
      <div class="metrica"><b class="gtext">${semanasSeguidas()}</b><span>semanas seguidas</span></div>
      <div class="metrica"><b class="gtext">${S.sessions.length}</b><span>treinos no total</span></div>
    </div>
    <h2 class="titulo-sec">Seus treinos <small>${T.length} fichas</small></h2>
    <div class="lista">
      ${T.map(w => {
        const l = lastSessionOf(w.id);
        const on = act && act.wid === w.id;
        return `
        <a class="card card-treino" href="${on ? '#/treino' : '#/ficha/' + w.id}">
          <div class="selo ${on ? 'grad' : ''}">${selo(w)}</div>
          <div class="ct-txt">
            <div class="ct-nome">${esc(w.nome)} <span class="mt" style="font-weight:500">· ${esc(w.sub)}</span></div>
            <div class="ct-sub">${on ? 'em andamento' : `${w.ex.length} exercício${w.ex.length > 1 ? 's' : ''} · ${l ? ago(l.start) : 'ainda não feito'}`}</div>
          </div>
          <span class="ct-seta">${ic('direita')}</span>
        </a>`;
      }).join('')}
    </div>`;
  app.querySelectorAll('[data-start]').forEach(b => b.onclick = () => startWorkout(b.dataset.start));
}

/* ================================================================ ver a ficha (sem começar o treino) */
function viewFicha(wid) {
  const w = workout(wid);
  if (!w) { location.hash = '#/'; return; }
  const l = lastSessionOf(w.id);
  const series = w.ex.reduce((n, ex) => n + ex.s, 0);
  const emAndamento = S.active && S.active.wid === w.id;
  const botao = emAndamento
    ? `<a class="btn-claro" href="#/treino">${ic('play')} Continuar treino</a>`
    : `<button class="btn-claro" data-start="${w.id}">${ic('play')} Começar treino</button>`;
  app.innerHTML = `
    <a class="voltar-link" href="#/">${ic('voltar')} Treinos</a>
    <div class="hero grad">
      <div class="rot">${ic('lista')} Ficha</div>
      <h2>${esc(w.nome)}</h2>
      <p>${esc(w.sub)} · ${w.ex.length} exercícios · ${series} séries${l ? ' · último ' + ago(l.start) : ''}</p>
      ${botao}
    </div>
    <div class="lista" style="margin-top:12px">
      ${w.ex.map((ex, i) => {
        const last = lastFor(ex.k);
        return `
        <div class="card ex">
          <div class="ex-topo">
            ${capa(ex.k)}
            <div class="ex-info">
              <div class="ex-cab">
                <div class="ex-num"><span>${i + 1}</span></div>
                <h2>${esc(ex.n)}</h2>
              </div>
              <div class="alvo"><span>${ex.s} × ${esc(ex.r)}${ex.u === 's' ? 's' : ''}</span>${ex.i ? `<span>${ic('timer')} ${ex.i}s</span>` : ''}</div>
              ${last ? `<div class="ultima">Última vez · ${ago(last.at)}<br><b>${esc(setsText(last.sets, ex))}</b></div>` : ''}
              <a class="link" href="#/exercicio/${ex.k}">${ic('grafico')} evolução</a>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>
    ${emAndamento ? '' : `<div style="padding:8px 14px"><button class="btn grad cheio" data-start="${w.id}">${ic('play')} Começar treino</button></div>`}`;
  app.querySelectorAll('[data-start]').forEach(b => b.onclick = () => startWorkout(b.dataset.start));
}

function startWorkout(wid) {
  if (S.active) {
    if (S.active.wid === wid) { location.hash = '#/treino'; return; }
    perguntar('Você tem outro treino em andamento', 'Se começar este, o outro é descartado.', 'Descartar e começar', true)
      .then(ok => { if (ok) { S.active = null; startWorkout(wid); } });
    return;
  }
  const w = workout(wid);
  const entries = {};
  w.ex.forEach(ex => { entries[ex.k] = { sets: Array.from({ length: ex.s }, () => ({ w: '', r: '', d: false })), note: '' }; });
  S.active = { id: 's' + Date.now(), wid, start: Date.now(), entries };
  S.rest = null;
  save();
  location.hash = '#/treino';
}

/* ================================================================ treino em andamento */
function placeholders(ex, i, sid) {
  const last = lastFor(ex.k, sid);
  const ls = last && (last.sets[i] || last.sets[last.sets.length - 1]);
  let w = ls && ls.w ? ls.w : '';
  // sem histórico: sugere o mesmo peso da série anterior de hoje
  if (!w && S.active && S.active.id === sid) {
    const hoje = S.active.entries[ex.k].sets;
    for (let j = i - 1; j >= 0 && !w; j--) w = hoje[j].w;
  }
  return { w, r: ls && ls.r ? ls.r : targetReps(ex, i) };
}

function viewActive() {
  const act = S.active;
  if (!act) { location.hash = '#/'; return; }
  const w = workout(act.wid);
  const scroll = window.scrollY;

  app.innerHTML = `
    <div class="topbar fixo">
      <a class="icon-btn" href="#/" aria-label="Voltar">${ic('voltar')}</a>
      <h1>${esc(w.nome)}<span class="sub" id="elapsed">${esc(w.sub)} · ${dur(Date.now() - act.start)}</span></h1>
      <button class="btn grad" id="finish" style="padding:10px 16px">${ic('check')} Finalizar</button>
    </div>
    <div style="height:8px"></div>
    ${w.ex.map((ex, idx) => exerciseCard(ex, idx, act)).join('')}
    <div style="padding:8px 14px"><button class="btn perigo cheio" id="discard">${ic('lixo')} Descartar treino</button></div>`;
  window.scrollTo(0, scroll);

  app.querySelector('#finish').onclick = finishWorkout;
  app.querySelector('#discard').onclick = async () => {
    if (!await perguntar('Descartar este treino?', 'Nada dele vai ser salvo.', 'Descartar', true)) return;
    S.active = null; S.rest = null; save(); location.hash = '#/';
  };
  app.querySelectorAll('input[data-k]').forEach(inp => {
    inp.oninput = () => { act.entries[inp.dataset.k].sets[+inp.dataset.i][inp.dataset.f] = inp.value.trim(); save(); };
    inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
  });
  app.querySelectorAll('textarea[data-k]').forEach(t => { t.oninput = () => { act.entries[t.dataset.k].note = t.value; save(); }; });
  app.querySelectorAll('[data-chk]').forEach(b => b.onclick = () => {
    const [k, i] = b.dataset.chk.split('|');
    const ex = w.ex.find(e => e.k === k);
    const set = act.entries[k].sets[+i];
    if (!set.d) {
      const ph = placeholders(ex, +i, act.id); // se não digitou, usa o valor sugerido
      if (set.w === '' && !ex.nw) set.w = ph.w;
      if (set.r === '') set.r = ph.r;
      set.d = true;
      if (ex.i) startRest(ex.i);
    } else set.d = false;
    save(); viewActive();
  });
  app.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    const sets = act.entries[b.dataset.add].sets;
    const prev = sets[sets.length - 1];
    sets.push({ w: prev ? prev.w : '', r: '', d: false });
    save(); viewActive();
  });
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const sets = act.entries[b.dataset.del].sets;
    if (sets.length > 1) { sets.pop(); save(); viewActive(); }
  });
  app.querySelectorAll('[data-note]').forEach(b => b.onclick = () => {
    const t = app.querySelector(`textarea[data-k="${b.dataset.note}"]`);
    t.style.display = 'block'; b.style.display = 'none'; t.focus();
  });
}

function exerciseCard(ex, idx, act) {
  const e = act.entries[ex.k];
  const last = lastFor(ex.k, act.id);
  const feito = e.sets.length && e.sets.every(s => s.d);
  return `
    <div class="card ex${feito ? ' feito' : ''}">
      <div class="ex-topo">
        ${feito ? '' : capa(ex.k)}
        <div class="ex-info">
          <div class="ex-cab">
            <div class="ex-num"><span>${idx + 1}</span>${feito ? ic('check') : ''}</div>
            <h2>${esc(ex.n)}</h2>
          </div>
          <div class="alvo"><span>${ex.s} × ${esc(ex.r)}${ex.u === 's' ? 's' : ''}</span>${ex.i ? `<span>${ic('timer')} ${ex.i}s</span>` : ''}</div>
          <div class="ultima">${last ? `Última vez · ${ago(last.at)}<br><b>${esc(setsText(last.sets, ex))}</b>` : 'Primeira vez registrando este exercício'}
            ${last && last.note ? `<br><span class="nota">${ic('nota')}</span>${esc(last.note)}` : ''}</div>
        </div>
      </div>
      <table class="series">
        <tr><th>Série</th>${ex.nw ? '' : '<th>kg</th>'}<th>${ex.u === 's' ? 'seg' : 'reps'}</th><th></th></tr>
        ${e.sets.map((s, i) => {
          const ph = placeholders(ex, i, act.id);
          return `
          <tr class="${s.d ? 'on' : ''}">
            <td class="n">${i + 1}</td>
            ${ex.nw ? '' : `<td><input inputmode="decimal" data-k="${ex.k}" data-i="${i}" data-f="w" value="${esc(s.w)}" placeholder="${esc(ph.w || '–')}" aria-label="Peso série ${i + 1}"></td>`}
            <td><input inputmode="numeric" data-k="${ex.k}" data-i="${i}" data-f="r" value="${esc(s.r)}" placeholder="${esc(ph.r)}" aria-label="Repetições série ${i + 1}"></td>
            <td style="width:52px"><button class="chk${s.d ? ' on' : ''}" data-chk="${ex.k}|${i}" aria-label="Marcar série ${i + 1}">${ic('check')}</button></td>
          </tr>`;
        }).join('')}
      </table>
      <div class="ex-acoes">
        <button class="link" data-add="${ex.k}">${ic('mais')} série</button>
        ${e.sets.length > 1 ? `<button class="link" data-del="${ex.k}">${ic('menos')} série</button>` : ''}
        <button class="link" data-note="${ex.k}" style="${e.note ? 'display:none' : ''}">${ic('nota')} anotação</button>
        <a class="link" href="#/exercicio/${ex.k}" style="margin-left:auto">${ic('grafico')} evolução</a>
      </div>
      <textarea data-k="${ex.k}" placeholder="Ex: banco na posição 4, subir peso na próxima" style="${e.note ? '' : 'display:none'}">${esc(e.note)}</textarea>
    </div>`;
}

async function finishWorkout() {
  const act = S.active;
  const st = sessionStats(act);
  if (!st.sets) {
    if (await perguntar('Nenhuma série marcada', 'Marque o ✓ das séries que você fez. Se quiser, pode descartar este treino.', 'Descartar treino', true, 'Voltar ao treino')) {
      S.active = null; S.rest = null; save(); location.hash = '#/';
    }
    return;
  }
  if (!await perguntar('Finalizar o treino?', `${st.sets} série${st.sets > 1 ? 's' : ''} marcada${st.sets > 1 ? 's' : ''} em ${dur(Date.now() - act.start)}. As séries sem ✓ não são salvas.`, 'Finalizar e salvar', false, 'Continuar treinando')) return;
  if (S.active !== act) return;
  act.end = Date.now();
  Object.keys(act.entries).forEach(k => {
    const e = act.entries[k];
    e.sets = doneSets(e).map(({ w, r }) => ({ w, r, d: true }));
    if (!e.sets.length && !e.note) delete act.entries[k];
  });
  S.sessions.push(act);
  S.active = null; S.rest = null;
  save();
  location.hash = '#/sessao/' + act.id;
  toast('Treino salvo!');
}

/* ================================================================ histórico */
function viewHistory() {
  const list = [...S.sessions].reverse();
  let mesAtual = '';
  app.innerHTML = `
    <div class="ola"><p>Tudo que você já fez</p><h1>Histórico</h1></div>
    ${list.length ? `<div class="lista" style="margin-top:8px">${list.map(s => {
      const w = workout(s.wid) || { nome: 'Treino', sub: '' };
      const st = sessionStats(s);
      const d = new Date(s.start);
      const mes = `${MESES[d.getMonth()]} ${d.getFullYear()}`;
      const cab = mes !== mesAtual ? `<div class="mes" style="padding:10px 8px 0">${mes}</div>` : '';
      mesAtual = mes;
      return `${cab}
      <a class="card item" href="#/sessao/${s.id}">
        <div class="item-data">${DIAS[d.getDay()]}<b>${d.getDate()}</b></div>
        <div class="item-txt">
          <div class="item-tit">${esc(w.nome)} · ${esc(w.sub)}</div>
          <div class="item-sub">${dur(s.end - s.start)} · ${st.sets} séries${st.vol ? ` · ${st.vol.toLocaleString('pt-BR')} kg` : ''}</div>
        </div>
        <span class="ct-seta">${ic('direita')}</span>
      </a>`;
    }).join('')}</div>` : '<div class="vazio">Nenhum treino salvo ainda.<br>Comece um na aba Treinos.</div>'}`;
}

function viewSession(id) {
  const s = S.sessions.find(x => x.id === id);
  if (!s) { location.hash = '#/historico'; return; }
  const w = workout(s.wid) || { nome: 'Treino', sub: '' };
  const st = sessionStats(s);
  app.innerHTML = `
    <a class="voltar-link" href="#/historico">${ic('voltar')} Histórico</a>
    <div class="hero grad">
      <div class="rot">${ic('calendario')} ${fmtDate(s.start)}</div>
      <h2>${esc(w.nome)}</h2>
      <p style="margin:0">${esc(w.sub)} · ${dur(s.end - s.start)} · ${st.sets} séries${st.vol ? ` · ${st.vol.toLocaleString('pt-BR')} kg levantados` : ''}</p>
    </div>
    <div class="lista" style="margin-top:12px">
    ${Object.keys(s.entries).map(k => {
      const ex = EXS[k] || { n: k };
      const e = s.entries[k];
      return `
      <a class="card" href="#/exercicio/${k}" style="display:block">
        <div class="item-tit">${esc(ex.n)}</div>
        <div class="chips">${e.sets.map(x => `<span class="chip">${x.w ? `<b>${fmtW(num(x.w))}kg</b> × ` : ''}${esc(x.r)}${ex.u === 's' ? 's' : ''}</span>`).join('')}</div>
        ${e.note ? `<div class="item-sub" style="margin-top:8px"><span class="nota">${ic('nota')}</span>${esc(e.note)}</div>` : ''}
      </a>`;
    }).join('')}
    </div>
    <div style="padding:16px 14px"><button class="btn perigo cheio" id="del">${ic('lixo')} Apagar este treino</button></div>`;
  app.querySelector('#del').onclick = async () => {
    if (!await perguntar('Apagar este treino?', 'Ele sai do histórico e não dá pra desfazer.', 'Apagar', true)) return;
    S.sessions = S.sessions.filter(x => x.id !== id); save(); location.hash = '#/historico';
  };
}

/* ================================================================ evolução */
function viewProgressList() {
  app.innerHTML = `
    <div class="ola"><p>Seus recordes e progresso</p><h1>Evolução</h1></div>
    ${T.map(w => `
      <h2 class="titulo-sec" style="font-size:15px">${esc(w.nome)} <small>${esc(w.sub)}</small></h2>
      <div class="lista">
      ${w.ex.map(ex => {
        const best = bestOf(ex.k);
        const last = lastFor(ex.k);
        return `
        <a class="card card-treino" href="#/exercicio/${ex.k}" style="padding:10px 14px 10px 10px">
          <div class="mini">${imgEx(ex.k)}</div>
          <div class="ct-txt"><div style="font-weight:600">${esc(ex.n)}</div>
            <div class="ct-sub">${last ? 'último ' + ago(last.at) : 'sem registros'}</div></div>
          ${best != null ? `<span class="recorde">${ic('trofeu')} ${fmtW(best)} kg</span>` : ''}
          <span class="ct-seta">${ic('direita')}</span>
        </a>`;
      }).join('')}
      </div>`).join('')}`;
}

function viewExercise(k) {
  const ex = EXS[k];
  if (!ex) { location.hash = '#/progresso'; return; }
  const h = historyOf(k);
  const pts = h.filter(x => x.max != null);
  const best = bestOf(k);
  app.innerHTML = `
    <a class="voltar-link" href="javascript:history.back()">${ic('voltar')} Voltar</a>
    <div class="ola" style="padding-top:8px"><h1>${esc(ex.n)}</h1></div>
    ${ex.v && navigator.onLine
      ? `<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ex.v)}?playsinline=1&rel=0&loop=1&playlist=${encodeURIComponent(ex.v)}"
           title="Vídeo: ${esc(ex.n)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
      : `<div class="player sem-video">${imgEx(k)}</div>`}
    ${pts.length ? `
    <div class="card-graf grad">
      <div class="rot">Recorde</div>
      <div class="grande">${fmtW(best)} kg</div>
      ${pts.length >= 2 ? grafico(pts) : '<p style="margin:0 0 6px;opacity:.85;font-size:14px">Faça mais um treino para ver o gráfico.</p>'}
    </div>` : ''}
    ${h.length ? `<h2 class="titulo-sec">Registros <small>${h.length}</small></h2>` + [...h].reverse().map(x => `
      <div class="card reg">
        <div class="reg-cab"><span>${fmtDate(x.s.start)} · ${ago(x.s.start)}</span>${x.max != null ? `<b>${fmtW(x.max)} kg</b>` : ''}</div>
        <div class="chips">${x.sets.map(y => `<span class="chip">${y.w ? `<b>${fmtW(num(y.w))}kg</b> × ` : ''}${esc(y.r)}${ex.u === 's' ? 's' : ''}</span>`).join('')}</div>
        ${x.note ? `<div class="item-sub" style="margin-top:8px"><span class="nota">${ic('nota')}</span>${esc(x.note)}</div>` : ''}
      </div>`).join('') : '<div class="vazio">Ainda não tem registros deste exercício.</div>'}`;
}

function grafico(pts) {
  const W = 320, H = 140;
  const vals = pts.map(p => p.max);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (lo === hi) { lo -= 5; hi += 5; }
  const x = i => 8 + (i * (W - 16)) / (pts.length - 1);
  const y = v => 12 + (H - 36) * (1 - (v - lo) / (hi - lo));
  // curva suave
  let d = `M${x(0)},${y(vals[0])}`;
  for (let i = 1; i < pts.length; i++) {
    const cx = (x(i - 1) + x(i)) / 2;
    d += ` C${cx},${y(vals[i - 1])} ${cx},${y(vals[i])} ${x(i)},${y(vals[i])}`;
  }
  const dm = ts => { const t = new Date(ts); return `${t.getDate()}/${t.getMonth() + 1}`; };
  const iMax = vals.indexOf(Math.max(...vals));
  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico do maior peso por treino">
    <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L${x(pts.length - 1)},${H - 22} L${x(0)},${H - 22} Z" fill="url(#area)"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.max)}" r="${i === iMax ? 5 : 3}" fill="${i === iMax ? '#fff' : 'rgba(255,255,255,.7)'}"/>`).join('')}
    <text x="${x(0)}" y="${H - 4}" fill="currentColor" opacity=".8" font-size="11">${dm(pts[0].s.start)}</text>
    <text x="${x(pts.length - 1)}" y="${H - 4}" fill="currentColor" opacity=".8" font-size="11" text-anchor="end">${dm(pts[pts.length - 1].s.start)}</text>
  </svg>`;
}

/* ================================================================ ajustes */
function viewSettings() {
  const modo = cfg.modo || 'claro', estilo = cfg.estilo || 'glass', tema = cfg.tema || 'rosa';
  app.innerHTML = `
    <div class="ola"><p>Do seu jeito</p><h1>Ajustes</h1></div>
    <div style="height:12px"></div>
    <div class="bloco"><h2>Modo</h2><div class="dupla">
      ${[['claro', 'Claro'], ['escuro', 'Escuro']].map(([k, n]) => `<button class="escolha ${modo === k ? 'on' : ''}" data-modo="${k}">${ic('modo-' + k)}${n}</button>`).join('')}
    </div></div>
    <div class="bloco"><h2>Estilo</h2><div class="dupla">
      ${[['glass', 'Vidro e brilho'], ['normal', 'Normal']].map(([k, n]) => `<button class="escolha ${estilo === k ? 'on' : ''}" data-estilo="${k}">${ic('estilo-' + k)}${n}</button>`).join('')}
    </div></div>
    <div class="bloco"><h2>Cor do app</h2><div class="temas">
      ${Object.entries(TEMAS).map(([k, [n, a, b]]) => `<button class="tema ${tema === k ? 'on' : ''}" data-tema="${k}"><span class="amostra" style="background:linear-gradient(120deg,${a},${b})"></span>${n}</button>`).join('')}
    </div></div>
    <div class="bloco"><h2>Backup</h2>
      <p>Seus treinos ficam guardados só neste celular. Exporte um backup de vez em quando para não perder nada.</p>
      <div class="dupla">
        <button class="escolha" id="exp">${ic('compartilhar')}Exportar</button>
        <button class="escolha" id="imp">${ic('importar')}Importar</button>
      </div>
      <input type="file" id="file" accept=".json,application/json" hidden>
    </div>`;
  const muda = (k, v) => { cfg[k] = v; salvarCfg(); aplicarTema(); viewSettings(); };
  app.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => muda('modo', b.dataset.modo));
  app.querySelectorAll('[data-estilo]').forEach(b => b.onclick = () => muda('estilo', b.dataset.estilo));
  app.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => muda('tema', b.dataset.tema));
  app.querySelector('#exp').onclick = exportData;
  const f = app.querySelector('#file');
  app.querySelector('#imp').onclick = () => f.click();
  f.onchange = () => importData(f.files[0]);
}

function exportData() {
  const blob = new Blob([JSON.stringify({ app: 'meu-treino', v: 1, sessions: S.sessions }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `treino-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importData(file) {
  if (!file) return;
  file.text().then(async txt => {
    let d;
    try { d = JSON.parse(txt); } catch (e) { d = null; }
    if (!d || !Array.isArray(d.sessions)) { toast('Não consegui ler esse arquivo de backup.'); return; }
    if (!await perguntar(`Importar ${d.sessions.length} treinos?`, `Isso substitui o histórico atual (${S.sessions.length} treinos).`, 'Importar', true)) return;
    S.sessions = d.sessions; save(); toast('Backup importado!');
  });
}

/* ================================================================ timer de descanso */
const descEl = document.getElementById('descanso');
const descTempo = document.getElementById('desc-tempo');
const anel = document.getElementById('anel');
const CIRC = 163.4;
document.getElementById('anel-ic').innerHTML = ic('timer');
let audio;

function startRest(sec) { S.rest = { end: Date.now() + sec * 1000, total: sec, alerted: false }; save(); tickRest(); }
function hideRest() { descEl.classList.remove('show', 'fim'); app.classList.remove('com-timer'); }
function beep() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach(t => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.3, audio.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t + 0.2);
      o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.2);
    });
  } catch (e) { /* sem som */ }
}
function tickRest() {
  const r = S.rest;
  // o timer só aparece na tela do treino
  if (!r || !S.active || !location.hash.startsWith('#/treino')) { hideRest(); return; }
  const left = Math.ceil((r.end - Date.now()) / 1000);
  descEl.classList.add('show'); app.classList.add('com-timer');
  if (left > 0) {
    descEl.classList.remove('fim');
    descTempo.textContent = relogio(left);
    anel.style.strokeDashoffset = String(CIRC * (1 - left / r.total));
  } else {
    descEl.classList.add('fim');
    descTempo.textContent = 'Bora!';
    anel.style.strokeDashoffset = String(CIRC);
    if (!r.alerted) {
      r.alerted = true; save();
      if (navigator.vibrate) navigator.vibrate([300, 120, 300]);
      beep();
    }
    if (left < -10) { S.rest = null; save(); hideRest(); }
  }
}
document.getElementById('desc-mais').onclick = () => {
  if (!S.rest) return;
  S.rest.end = Math.max(S.rest.end, Date.now()) + 15000;
  S.rest.total += 15; S.rest.alerted = false; save(); tickRest();
};
document.getElementById('desc-pular').onclick = () => { S.rest = null; save(); hideRest(); };

setInterval(() => {
  tickRest();
  const el = document.getElementById('elapsed');
  if (el && S.active) el.textContent = `${workout(S.active.wid).sub} · ${dur(Date.now() - S.active.start)}`;
}, 250);

/* ================================================================ início */
aplicarTema();
/* ================================================================ vídeo do exercício */
function abrirVideo(id) {
  const fundo = document.createElement('div');
  fundo.className = 'video-fundo';
  fundo.innerHTML = `
    <div class="video-caixa">
      ${navigator.onLine
        ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${encodeURIComponent(id)}"
             title="Vídeo do exercício" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
        : '<div class="video-off">Sem internet agora. O vídeo precisa de conexão para tocar.</div>'}
    </div>
    <button class="video-fechar" aria-label="Fechar vídeo">${ic('x')}</button>`;
  const fechar = () => { fundo.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') fechar(); };
  fundo.onclick = e => { if (!e.target.closest('.video-caixa')) fechar(); };
  document.addEventListener('keydown', esc);
  document.body.appendChild(fundo);
}
document.addEventListener('click', e => {
  const p = e.target.closest('[data-play]');
  if (p) {
    e.preventDefault();
    if (!navigator.onLine) { toast('Sem internet agora. O vídeo precisa de conexão.'); return; }
    const caixa = document.createElement('div');
    caixa.className = 'ex-video tocando';
    caixa.innerHTML = iframeVideo(p.dataset.play, 'Vídeo do exercício');
    p.replaceWith(caixa);
    return;
  }
  const b = e.target.closest('[data-video]');
  if (b) { e.preventDefault(); abrirVideo(b.dataset.video); }
});

window.addEventListener('hashchange', () => { document.querySelector('.video-fundo')?.remove(); route(); window.scrollTo(0, 0); });
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
