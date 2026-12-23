// Monta a mensagem de orçamento com as peças marcadas no catálogo.
(() => {
  const form = document.getElementById('form-pedido');
  const resumo = document.getElementById('resumo');
  const aviso = document.getElementById('aviso');
  const avisoPadrao = aviso.textContent;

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

    if (valor('detalhes')) linhas.push('', valor('detalhes'));

    const quem = [valor('nome'), valor('cidade')].filter(Boolean).join(', ');
    if (quem) linhas.push('', quem);
    return linhas.join('\n');
  }

  function avisar(texto, erro = false) {
    aviso.textContent = texto;
    aviso.toggleAttribute('data-erro', erro);
  }

  function atualizar() {
    const itens = marcadas().map((el) => el.value);
    resumo.textContent = itens.length ? itens.join(', ') : 'Nenhum serviço marcado.';
  }

  // Precisa de ao menos um item marcado ou de uma descrição.
  function valido() {
    const ok = marcadas().length > 0 || valor('detalhes') !== '';
    form.elements.detalhes.setAttribute('aria-invalid', String(!ok));
    if (!ok) {
      avisar('O pedido está vazio. Marque um serviço ou descreva a peça.', true);
      form.elements.detalhes.focus();
    }
    return ok;
  }

  form.addEventListener('input', () => {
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
      avisar('O navegador não deixou copiar. Tente de novo ou use o WhatsApp.', true);
    }
  });

  atualizar();
})();
