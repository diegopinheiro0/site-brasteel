# Site da Brasteel

Página única em HTML, CSS e JavaScript, sem etapa de build. Abra `index.html` no navegador.

## Antes de publicar

1. **WhatsApp:** em `index.html`, preencha `data-whatsapp` no formulário (só dígitos, com 55 e DDD).
2. **Rodapé:** troque "Telefone a confirmar" e "Endereço a confirmar".
3. **Catálogo:** confirme cada item com a empresa. A lista atual é uma sugestão baseada nos serviços informados e nas descrições dos CNAEs 2539-0/01 e 2513-6/00.
4. **Google:** remova a linha `<meta name="robots" content="noindex">`.

## Mudar o catálogo

Cada item é uma linha `<label class="item">` em `index.html`. O `value` é o nome que vai na mensagem e `data-servico` é o serviço em que ele aparece.
