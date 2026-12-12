# Visual Design QA

**Da comparação de telas ao checklist de correções.** O Visual Design QA compara uma captura do design de referência com uma captura da implementação. Na V7.5, o Gemini usa os recortes e as medições visuais para sugerir uma correção por item e uma prioridade para a equipe revisar.

| Aplicação | Acesso |
| --- | --- |
| [V7.5 · Prévia com Gemini](https://deploy-preview-2--visual-design-qa.netlify.app/) | Versão avaliada neste README. Requer acesso à equipe na Netlify. |
| [V7.1 · Aplicação pública](https://visual-design-qa.netlify.app/) | Comparação local, sem Gemini. O fluxo de IA está ilustrado abaixo. |

**Para quem** — Product Designers, profissionais de UX/UI, QA e desenvolvimento front-end que precisam verificar a fidelidade visual de uma implementação e comunicar ajustes antes da entrega.

**Tarefa de avaliação** — Compare a tela de campanhas da demonstração, localize o botão “Nova campanha”, confira a recomendação e exporte o checklist para desenvolvimento.

> [!IMPORTANT]
> Use apenas telas fictícias na V7.5. Ao iniciar a comparação, você autoriza o envio automático de recortes e medições visuais ao Google Gemini via Netlify, inclusive após ajustes. O plano gratuito pode envolver revisão humana e uso dos dados para melhorar o serviço. Não envie material corporativo, confidencial ou com dados pessoais.

## Fluxo principal

1. **Preparar.** Na página inicial, escolha **Explorar demonstração com Gemini** ou envie duas capturas do mesmo estado da interface. A é a referência e B é a implementação.
2. **Comparar.** Com os dois arquivos válidos, clique em **Comparar e enviar recortes ao Gemini**. Se houver uma proposta de alinhamento, confira a prévia, aplique o ajuste, mantenha os originais ou ajuste manualmente.
3. **Revisar.** O mapa destaca as regiões divergentes enquanto o Gemini analisa os recortes em segundo plano. Abra **Checklist**, localize cada item na imagem e confira a recomendação e a prioridade sugerida.
4. **Decidir e compartilhar.** Edite o texto, confirme ou descarte cada item. Copie a lista ou exporte o relatório em PDF ou Markdown antes de iniciar uma nova comparação.

## Telas e elementos

### 1. Início · Compare o design com a implementação

![Tela inicial com demonstração, campos A e B, aviso de envio e ação de comparação](docs/telas/inicio.jpg)

- **Entradas** — selecione, arraste ou cole imagens PNG, JPEG ou WebP de até 12 MP e 16.000 px por lado. Use a seta entre os campos para inverter A e B.
- **Carregamento** — durante a leitura aparece “Abrindo imagem…”. O botão de comparação fica desabilitado até os dois arquivos serem válidos.
- **Recuperação** — se aparecer “Formato inválido. Use PNG, JPEG ou WebP.”, substitua o arquivo indicado. Dimensões diferentes geram um aviso para revisar o alinhamento.

### 2. Alinhamento · Alinhar imagens

![Ajuste manual com imagens sobrepostas, controle de opacidade, guias e ações de ajuste](docs/telas/alinhamento.jpg)

**Verificando o alinhamento** exibe o progresso e permite cancelar ou ajustar manualmente. A referência permanece fixa. Arraste B ou use as setas para mover a implementação. Ajuste a opacidade para conferir as bordas e use **Aplicar ajustes**. Se a sobreposição for insuficiente, aproxime as imagens ou envie capturas com mais área em comum.

### 3. Design Review · Checklist Design Review

![Comparação lado a lado com marcadores numerados e recomendações no checklist](docs/telas/checklist.jpg)

*Captura local com respostas reproduzidas do teste da V7.5 e prioridades ilustrativas. O resultado do Gemini pode variar.*

| Elemento | Como usar |
| --- | --- |
| Lado a lado, Deslizar, Sobrepor e Diferenças | Alterne a visualização para investigar o mesmo ponto. |
| Similaridade por pixels | Interprete o percentual conforme a tolerância e a área comparada. Ele não mede qualidade de UX. |
| Marcadores e Localizar | Relacione cada apontamento à região correspondente. Uma recomendação pode agrupar regiões próximas. |
| Progresso do Gemini | Acompanhe quantos itens foram analisados. “Sem conclusão” indica que o recorte precisa de inspeção humana. |
| Prioridade e status | Filtre por prioridade e por A revisar, Confirmado ou Descartado. |
| Item de revisão | Edite o apontamento e a prioridade, salve ou cancele. Também é possível adicionar itens, excluir em lote e desfazer. |

**Exemplo da demonstração.** O botão “Nova campanha” mudou de roxo para verde e ficou menos arredondado. A V7.5 apresentou uma recomendação única para restaurar a cor de fundo `#6853D9` e aumentar o arredondamento. O designer confere o recorte antes de confirmar.

<details>
<summary>Estado de erro · Gemini indisponível</summary>

![Checklist com indicação de falha da análise e recortes disponíveis para inspeção](docs/telas/revisao.jpg)

*Falha simulada localmente.* Se a cota acabar ou a IA ficar indisponível, o mapa e os recortes continuam acessíveis. Volte ao início e retome a revisão para tentar novamente. Se não houver diferenças acima da tolerância, reduza o limite para conferir os pixels.

</details>

### 4. Exportar relatório

**Copiar checklist** copia a lista completa. Em **Exportar relatório**, escolha **Baixar PDF** ou **Markdown**. Durante a geração aparece “Preparando PDF…”. Se houver falha, tente novamente ou exporte em Markdown.

> Os filtros alteram apenas a visualização. O relatório inclui também os itens descartados. A sessão é temporária. Exporte antes de recarregar a página.

## Roteiro para análise de UX com IA

Abra uma conversa independente para cada análise. Inclua a descrição do produto, o fluxo e as capturas acima. Se a prévia estiver inacessível, identifique as conclusões baseadas apenas nas imagens. Diferencie observações de hipóteses e não apresente abandono ou desempenho como dados medidos.

| Análise | Instrução para copiar |
| --- | --- |
| Avaliação heurística | Avalie a V7.5 pelas 10 heurísticas de Nielsen. Dê notas de 1 a 5. Para cada nota abaixo de 4, indique a tela, a evidência, o problema e uma melhoria. Organize em tabela. |
| Pontos de fricção | Identifique as cinco maiores dificuldades ao comparar, interpretar e compartilhar resultados. Classifique impacto e esforço em alto, médio ou baixo. Priorize e proponha uma solução simples para cada uma. |
| Otimização do fluxo | Identifique possíveis pontos de abandono. Proponha um fluxo mais curto, preservando o aviso de envio ao Gemini, a conferência das evidências e a decisão humana. Justifique cada alteração. |

**Antes dos testes com usuários**, consolide os achados repetidos, escolha três melhorias de alto impacto e baixo esforço e defina como verificar cada uma. Registre separadamente as propostas, as alterações implementadas e os resultados observados.

## Desenvolvimento

Com Node.js 22, npm e Python 3, execute na raiz do projeto

```sh
npm ci
node --test
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Abra [localhost:8080](http://localhost:8080). O build padrão executa a comparação local. A integração real com Gemini é exclusiva da prévia do [PR #2](https://github.com/daniela7reis/visual-design-qa/pull/2). A chave fica na Netlify, fora do repositório. Os testes automatizados utilizam respostas simuladas.

| Arquivo | Responsabilidade |
| --- | --- |
| `public/index.html` e `public/css/app.css` | Telas, diálogos, estilos e responsividade |
| `public/js/app.js` e `public/js/alignment.js` | Comparação, alinhamento com OpenCV.js, checklist e exportação |
| `poc/review.js` e `poc/analyze.mjs` | Fila de recortes, integração com Gemini e validação de respostas |
| `build.mjs` e `netlify.toml` | Build, dependências, licenças e configuração de deploy |

[Guia da integração Gemini](docs/gemini.md) · [Roteiro de validação](docs/validacao.md)
