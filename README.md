# Visual Design QA

**Compare o design com a implementação e transforme diferenças visuais em um checklist de correções.**

O Visual Design QA coloca o design de referência e a tela implementada lado a lado. A ferramenta destaca onde as duas imagens divergem e, na versão com IA, o Gemini sugere o que ajustar em cada região. Designers, profissionais de QA e desenvolvedores podem revisar o mesmo detalhe e compartilhar uma orientação acompanhada da evidência visual.

[**Experimentar o Visual Design QA**](https://visual-design-qa.netlify.app/)

**Beta com IA até 20 de dezembro de 2026, às 23h59 (Brasília).** Para uso profissional por maiores de 18 anos no Brasil, sem cadastro. São até cinco avaliações por navegador por dia, sujeitas a limites de rede e à cota compartilhada. Depois desse período, a mesma página continua disponível com comparação local.

## Do detalhe visual à correção

Imagine que o botão **Nova campanha** chegou à implementação com o fundo verde e os cantos menos arredondados. Na referência, o botão é roxo. Ao selecionar o marcador no checklist, você vê os dois recortes e pode conferir a recomendação no próprio contexto.

> **Botão Nova campanha**  
> Ajuste a cor de fundo para `#6853D9` e aumente o arredondamento dos cantos para corresponder à referência original.

![Comparação de duas telas de campanhas com marcadores numerados e o checklist de correções à direita](docs/telas/checklist.jpg)

*Exemplo ilustrativo do Beta com a tela de campanhas da demonstração.*

## Como usar

### 1. Escolha as duas telas

Em **A · Referência**, coloque o design esperado, como uma tela exportada do Figma. Em **B · Implementação**, coloque uma captura da interface desenvolvida. Você pode selecionar, arrastar ou colar arquivos PNG, JPEG ou WebP de até 12 megapixels por imagem.

Para começar sem arquivos, escolha **Explorar demonstração**. Se usar suas próprias capturas, procure mostrar o mesmo conteúdo, na mesma resolução e posição de rolagem.

> [!IMPORTANT]
> **Privacidade na versão com IA**  
> Você pode comparar interfaces reais e protótipos que tenha autorização para compartilhar. Ao iniciar a comparação com IA, a ferramenta envia automaticamente recortes e medições visuais ao Google Gemini, inclusive após ajustes. O serviço gratuito pode usar esse conteúdo para aprimoramento e revisão humana. Remova dados pessoais, sensíveis ou confidenciais antes de comparar. Para controlar o uso da IA, o Beta usa um identificador aleatório no navegador e contadores diários com identificadores pseudonimizados de navegador e rede.

### 2. Confira o alinhamento

Clique em **Comparar e enviar recortes ao Gemini** e confirme o aviso de privacidade. No modo local, escolha **Comparar imagens**. Se a ferramenta identificar um possível deslocamento, confira a prévia antes de aplicar o ajuste. Para alinhar manualmente, mantenha a referência fixa e arraste a implementação sobre ela. Ajuste a opacidade para conferir se os elementos coincidem.

![Ajuste manual com as imagens sobrepostas, guias de alinhamento e controle de opacidade](docs/telas/alinhamento.jpg)

### 3. Explore as diferenças

Alterne entre os modos de visualização conforme o detalhe que deseja investigar.

| Modo | Quando usar |
| --- | --- |
| **Lado a lado** | Conferir a composição geral e identificar elementos ausentes. |
| **Deslizar** | Passar o divisor sobre um componente para comparar as duas versões na mesma posição. |
| **Sobrepor** | Verificar se bordas, textos e espaçamentos estão alinhados. |
| **Diferenças** | Localizar as regiões em que os pixels mudaram. |

O percentual de **similaridade** indica quanto os pixels coincidem na área comparada, considerando a tolerância escolhida. Uma tela pode ter alta similaridade e ainda apresentar uma diferença importante em um botão ou valor.

### 4. Revise o checklist

No Beta, o Gemini analisa os recortes em segundo plano e combina as evidências visuais com as medições da ferramenta. Cada apontamento pode receber uma recomendação e uma prioridade sugerida.

Use **Localizar** para encontrar o trecho na tela. Confira a evidência, edite o texto ou a prioridade e marque o item como **Confirmado** ou **Descartado**. Se aparecer **Sem conclusão**, inspecione o recorte antes de decidir. Você também pode adicionar apontamentos e filtrar a lista por prioridade ou status.

### 5. Compartilhe com a equipe

Use **Copiar checklist** para levar os apontamentos a uma tarefa ou **Exportar relatório** para baixar um PDF ou Markdown com os recortes, as medições e o status de cada item.

O relatório inclui a lista completa, inclusive os itens descartados. Os filtros afetam apenas a visualização. Exporte antes de recarregar a página ou começar uma nova comparação.

[**Experimentar o Visual Design QA**](https://visual-design-qa.netlify.app/)
