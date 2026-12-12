# V7.2.4 — PoC de revisão por recorte

Apenas o build com CONTEXT=deploy-preview e HEAD=dev/gemini-poc inclui o botão e gera a função analyze. O endpoint aceita a URL padrão da prévia deste site e solicitações da mesma origem. A proteção de acesso depende da visibilidade privada da Netlify. O filtro de origem por si só não autentica visitantes.

## Configurar

No projeto da Netlify, cadastrar GEMINI_API_KEY somente no contexto Deploy Previews, preferindo o escopo Functions quando disponível. Manter a chave fora do Git, do cliente, de logs e de capturas. Restringir segredos em contribuições não confiáveis e revisar o código de previews antes de liberar a chave. Refazer o deploy do PR depois de configurar. Remover a chave após os testes.

## Testar

1. Rodar npm ci e node --test. Os testes usam respostas simuladas.
2. Rodar npm run build sem contexto de preview. Verificar ausência de dist/js/review.js e de generated-functions/analyze.mjs.
3. Rodar CONTEXT=deploy-preview HEAD=dev/gemini-poc npm run build e verificar a presença dos dois arquivos. Servir dist em HTTP testa a interface. A função requer a prévia Netlify.
4. Na prévia privada, abrir Explorar demonstração, editar um item com recorte e escolher Revisar com Gemini. Cancelar deve manter o texto sem chamada externa.
5. Autorizar apenas com exemplos fictícios. Conferir o componente, sentido A/B, divergências inventadas, utilidade e tempo da resposta. Comparar com o apontamento local. Aplicar, salvar e desfazer. A pontuação deve permanecer igual.
6. Conferir no resumo de deploy se a regra de cinco chamadas por minuto por domínio foi aceita. Validar bloqueio de visitante anônimo antes de testar com chave.

A função envia um PNG do recorte composto e instruções fixas ao Gemini 3.1 Flash-Lite. O código não persiste imagens. O plano gratuito pode utilizar entradas para melhoria e revisão humana. Não usar material pessoal ou confidencial. Ainda não há orçamento global diário, controle individual ou autorização para produção.

## V7.3 — Revisão em lote

O botão no checklist considera a lista completa, inclusive itens ocultos por filtros. A confirmação exibe cada recorte. Ficam de fora itens descartados, sem evidência atual, já analisados nesta sessão ou com sugestão incorporada. Apenas os PNGs dos recortes autorizados seguem para a função, uma chamada por recorte. A fila aguarda ao atingir cinco chamadas em 61 segundos nesta aba. A cota compartilhada da prévia pode interromper a fila antes disso.

Interromper preserva resultados concluídos e não desfaz envios anteriores. Em caso de falha, repetir a ação processa os itens restantes. Uma sugestão pendente fica na memória e pode expirar ao recalcular a comparação. O designer pode dispensar, adicionar o texto, usar a prioridade ou editar manualmente. Só o que for salvo entra na exportação. O selo identifica o trecho da IA enquanto mantido integralmente. A pontuação continua local.

Testes de regressão da interface com respostas simuladas: cancelar antes de enviar, falha 429 no segundo recorte, retomar sem repetir o primeiro, incorporar texto e prioridade, salvar, desfazer, dispensar e solicitar revisão individual.

## V7.4 — Análise automática (substitui o acionamento manual)

Na prévia, a ação de comparar informa o envio ao Gemini. A demonstração usa imagens fictícias. Anexar arquivos por si só não envia dados. Após a comparação, a fila inclui todos os recortes atuais elegíveis, inclusive após ajustes ou inclusão manual. Não envia textos do checklist, itens descartados, evidências obsoletas nem imagens sem divergências detectadas.

São até quatro PNGs por chamada, associados por índice validado. O resultado é mostrado no item como sugestão. Texto e prioridade finais continuam sob controle do designer. Os resultados são reutilizados em memória durante a avaliação. Voltar à Home interrompe a fila e não desfaz envios anteriores. Retomar tenta novamente os recortes com falha. Em falhas a pontuação e o checklist locais continuam disponíveis.

Validar com telas fictícias. Não habilitar produção sem revisar privacidade, cotas e qualidade. O plano gratuito pode usar recortes para melhoria do serviço e revisão humana.

## V7.5 — Uma recomendação por divergência

A versão de prévia guarda a hipótese local nos metadados do recorte automático. A função extrai apenas os sinais reconhecidos de cor, posição, tipografia e cantos. O Gemini confere esses sinais com a imagem. A análise de cantos compara cobertura nos quatro cantos de duas áreas de preenchimento uniforme com limites coincidentes. É um indício relativo, sem inferência de raio CSS.

A única recomendação automática exibida, editada, copiada e exportada é a resposta da IA. Sem resposta, o item mostra o estado da análise. O texto do designer é preservado e não é usado como instrução. Conferir recortes, prioridade e medidas antes de confirmar. A aprovação permanece humana.
