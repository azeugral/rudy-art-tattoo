(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const ZAP = '5588996816856';
  document.documentElement.classList.add('js');

  const nav = $('.nav'), rolar = () => nav.classList.toggle('rolou', scrollY > innerHeight * .5);
  addEventListener('scroll', rolar, { passive: true }); rolar();

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove('fora'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px' });
  $$('.sobe').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('fora'); io.observe(el); } });

  // celular em pé: um braço grande por vez (revezar)
  const retrato = matchMedia('(max-width:700px) and (orientation:portrait)'), bracos = ['.meio', '.dir', '.esq'].map(c => $('.braco' + c));
  let vez = 0;
  bracos[0].classList.add('ativo');
  setInterval(() => {
    if (!retrato.matches || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden || scrollY > innerHeight) return;
    bracos[vez].classList.remove('ativo');
    vez = (vez + 1) % bracos.length;
    bracos[vez].classList.add('ativo');
  }, 3800);

  const obras = $$('.obra'), mais = $('#mais');
  let filtro = 'todos', limite = 24;
  const pintar = () => {
    const lista = obras.filter(o => filtro === 'todos' || o.dataset.k === filtro);
    obras.forEach(o => { const i = lista.indexOf(o); o.hidden = i < 0 || i >= limite; });
    mais.parentElement.hidden = lista.length <= limite;
  };
  $$('.filtros button').forEach(b => b.onclick = () => {
    filtro = b.dataset.f; limite = 24;
    $$('.filtros button').forEach(x => x.setAttribute('aria-pressed', x === b));
    pintar();
  });
  mais.onclick = () => { limite += 24; pintar(); };

  const luz = $('#luz'), img = $('img', luz), leg = $('p', luz), form = $('#form');
  let atual, origem;
  const visiveis = () => obras.filter(o => !o.hidden);
  const mostrar = o => { atual = o; img.src = o.dataset.g; img.alt = leg.textContent = o.dataset.t; };
  const fechar = () => { luz.hidden = true; document.body.style.overflow = ''; origem && origem.focus({ preventScroll: true }); };
  const passo = d => { const v = visiveis(); mostrar(v[(v.indexOf(atual) + d + v.length) % v.length]); };
  obras.forEach(o => o.onclick = () => { origem = o; mostrar(o); luz.hidden = false; document.body.style.overflow = 'hidden'; $('.fecha', luz).focus(); });
  luz.onclick = e => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'x' || e.target === luz) return fechar();
    if (a === 'quero') {
      const texto = 'Quero uma peça no estilo de: ' + atual.dataset.t;
      origem = null; fechar(); form.ideia.value = texto;
      $('#marcar').scrollIntoView();
      return;
    }
    if (a) passo(+a);
  };
  addEventListener('keydown', e => {
    if (luz.hidden) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'ArrowRight') passo(1);
    if (e.key === 'ArrowLeft') passo(-1);
    if (e.key === 'Tab') {
      const b = $$('button', luz), i = b.indexOf(document.activeElement);
      e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });

  form.onsubmit = e => {
    e.preventDefault();
    const nome = form.nome.value.trim(), erro = $('.erro', form);
    erro.hidden = !!nome;
    if (!nome) { form.nome.focus(); return; }
    const linhas = [
      `Olá, Rudy! Sou *${nome}* e quero um orçamento.`, '',
      `*Tema:* ${form.tema.value}`,
      `*Cobertura:* ${form.cob.value}`,
      `*Local:* ${form.local.value}`,
      `*Tamanho:* ${form.tam.value}`,
      `*Disponibilidade:* ${form.quando.value}`,
    ];
    const ideia = form.ideia.value.trim();
    if (ideia) linhas.push(`*Ideia:* ${ideia}`);
    linhas.push('', '(pedido enviado pelo site)');
    window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
  };
})();
