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
