// Monta a mensagem de orçamento com as peças marcadas no catálogo.
(() => {
  const form = document.getElementById('form-pedido');
  const saida = document.getElementById('mensagem');
  const aviso = document.getElementById('aviso');
  const barra = document.getElementById('barra');
  const barraTexto = document.getElementById('barra-texto');
  const avisoPadrao = aviso.textContent;
  let pedidoVisivel = false;

  const marcadas = () => [...form.elements].filter((el) => el.name === 'peca' && el.checked);
  const valor = (nome) => (form.elements[nome].value || '').trim();

  function montar() {
    const linhas = ['Olá, Brasteel. Quero um orçamento.'];
    const porServico = new Map();
    for (const el of marcadas()) {
      const s = el.dataset.servico;
      porServico.set(s, [...(porServico.get(s) || []), el.value]);
    }
    if (porServico.size) linhas.push('');
    for (const [servico, pecas] of porServico) linhas.push(`${servico}: ${pecas.join(', ')}`);

    const extras = [
      ['Material', valor('material')],
      ['Quantidade', valor('quantidade')],
      ['Tenho', valor('base')],
      ['Detalhes', valor('detalhes')],
    ].filter(([, v]) => v);
    if (extras.length) linhas.push('', ...extras.map(([k, v]) => `${k}: ${v}`));

    const quem = [valor('nome'), valor('cidade')].filter(Boolean).join(', ');
    if (quem) linhas.push('', quem);
    return linhas.join('\n');
  }

  function avisar(texto, erro = false) {
    aviso.textContent = texto;
    aviso.toggleAttribute('data-erro', erro);
  }

  function atualizar() {
    saida.textContent = montar();
    const n = marcadas().length;
    barraTexto.textContent = n === 1 ? '1 item no pedido' : `${n} itens no pedido`;
    barra.hidden = n === 0 || pedidoVisivel;
  }

  // Precisa de ao menos um item marcado ou de uma descrição.
  function valido() {
    const ok = marcadas().length > 0 || valor('detalhes') !== '';
    form.elements.detalhes.setAttribute('aria-invalid', String(!ok));
    if (!ok) {
      avisar('O pedido está vazio. Marque um item no catálogo ou descreva a peça em “Medidas, uso e prazo”.', true);
      form.elements.detalhes.focus();
    }
    return ok;
  }

  // Os itens do catálogo ficam fora do <form> na página, por isso o evento é ouvido no documento.
  document.addEventListener('input', (e) => {
    if (e.target.form !== form) return;
    form.elements.detalhes.removeAttribute('aria-invalid');
    avisar(avisoPadrao);
    atualizar();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valido()) return;
    const numero = form.dataset.whatsapp.replace(/\D/g, '');
    if (!numero) {
      avisar('Nada foi enviado: o WhatsApp da Brasteel ainda não está ligado a esta página. Use “Copiar mensagem”.', true);
      return;
    }
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(montar())}`, '_blank', 'noopener');
  });

  document.getElementById('copiar').addEventListener('click', async () => {
    if (!valido()) return;
    try {
      await navigator.clipboard.writeText(montar());
      avisar('Mensagem copiada.');
    } catch {
      getSelection().selectAllChildren(saida);
      avisar('O navegador não deixou copiar. O texto está selecionado: copie por aí.', true);
    }
  });

  new IntersectionObserver(([e]) => { pedidoVisivel = e.isIntersecting; atualizar(); }).observe(document.getElementById('pedido'));
  atualizar();
})();
