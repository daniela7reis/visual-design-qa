# Visual Design QA

O Visual Design QA ajuda designers, profissionais de QA e desenvolvedores a encontrar diferenças entre o design de referência e a interface implementada. A ferramenta destaca cada região divergente e gera um checklist com evidências visuais, para que a equipe saiba onde agir e o que corrigir.

**[Experimentar o Visual Design QA](https://visual-design-qa.netlify.app/)**  
[Pitch escrito · 30 segundos](#pitch) · [Motion da aplicação · 25 segundos (MP4)](https://github.com/daniela7reis/visual-design-qa/raw/refs/heads/main/docs/visual-design-qa.mp4)

> **Beta com IA até 20/12/2026, às 23h59 de Brasília.** Disponível para uso profissional por adultos no Brasil, sem cadastro. Até cinco avaliações diárias por navegador, sujeitas às cotas da rede e do serviço. Após esse período, a comparação local continua no mesmo endereço.

## Pitch

Quanto tempo você leva para explicar o que mudou entre o Figma e a tela entregue? Imagine um botão com a cor errada e os cantos menos arredondados. No Visual Design QA, você envia as duas telas, a ferramenta localiza o botão e a IA sugere como corrigi-lo. Você confere a evidência e compartilha um checklist com a equipe, sem montar um relatório do zero.

## Como funciona

1. **Envie as duas telas.** Em **A · Referência**, coloque o design esperado. Em **B · Implementação**, adicione a captura da interface desenvolvida. Se preferir começar sem arquivos, escolha **Explorar demonstração**.
2. **Compare com IA.** Confira o alinhamento e ajuste a posição da implementação se necessário. A ferramenta identifica as regiões divergentes. Durante o Beta, o Gemini combina os recortes com as medições visuais e sugere uma correção e uma prioridade para cada diferença que consegue interpretar.
3. **Revise e compartilhe.** Use **Localizar** para conferir cada evidência. Edite, confirme ou descarte os apontamentos. Copie o checklist ou exporte o relatório em PDF ou Markdown para a equipe.

![Duas versões de uma tela de campanhas com marcadores numerados e um checklist de correções](docs/telas/checklist.jpg)

*Exemplo ilustrativo do Beta. No botão “Nova campanha”, a recomendação foi restaurar a cor de fundo `#6853D9` e aumentar o arredondamento dos cantos.*

<details>
<summary><strong>Dicas para comparar e interpretar os resultados</strong></summary>

- Use imagens PNG, JPEG ou WebP de até 12 megapixels cada. Procure capturar o mesmo conteúdo, na mesma resolução e posição de rolagem.
- Se as telas estiverem deslocadas, mantenha A fixa e arraste B. Ajuste a opacidade para conferir se os contornos coincidem.
- Alterne entre **Lado a lado**, **Deslizar**, **Sobrepor** e **Diferenças** para investigar a região marcada.
- A similaridade reflete os pixels da área comparada e a tolerância escolhida. Uma pontuação alta ainda pode esconder um erro importante em um botão ou valor.
- Quando aparecer **Sem conclusão**, confira o recorte manualmente. A prioridade sugerida também pode ser alterada.
- Os filtros afetam apenas a visualização. O relatório inclui os itens descartados. Exporte antes de recarregar a página ou iniciar outra comparação.

![Ajuste manual com sobreposição das telas e controle de opacidade](docs/telas/alinhamento.jpg)

</details>

> [!IMPORTANT]
> **Privacidade.** Use apenas imagens que você tenha autorização para compartilhar. Remova informações pessoais, sensíveis ou confidenciais. Ao confirmar o uso da IA, recortes e medições visuais são enviados ao Google Gemini via Netlify, inclusive após ajustes. O serviço gratuito pode utilizar o conteúdo para melhoria e revisão humana. O Beta usa um identificador aleatório no navegador e contadores diários pseudonimizados para limitar o consumo.

## Stack e decisões

| Tecnologia | Por que foi escolhida |
| --- | --- |
| HTML, CSS e JavaScript | Mantêm a interface e a comparação local no navegador, sem exigir instalação. |
| OpenCV.js e Canvas | O OpenCV.js auxilia no alinhamento. O Canvas permite comparar pixels, sobrepor telas e recortar as evidências. |
| API do Google Gemini | Interpreta as diferenças no contexto do componente e propõe uma ação de correção em português. |
| Netlify Functions | Intermedia a comunicação com o Gemini e aplica os limites do Beta no servidor. |
| GitHub e Netlify | Mantêm o histórico de mudanças e permitem revisar uma prévia antes de publicar no endereço principal. |

## Testes e próximos passos

Nos testes técnicos com a tela de campanhas, alteramos propriedades conhecidas para comparar os resultados com o design original.

| O que observamos | Decisão de produto |
| --- | --- |
| A IA detectou a mudança de cor do botão, mas em uma análise deixou passar o arredondamento. | Passamos a fornecer medições de cor e indícios sobre os cantos. No teste seguinte, a recomendação incluiu ambos os ajustes. |
| O cartão de conversões estava 20 px abaixo da referência. A análise com medições sugeriu movê-lo 20 px para cima. | Mantivemos a medição de posição como apoio à interpretação visual. |
| A mudança de tamanho do título ficou inconclusiva. | Exibimos **Sem conclusão** e mantivemos a evidência disponível para revisão humana. |

Esses resultados descrevem um cenário controlado. Ainda precisamos avaliar a consistência em outras interfaces e observar como designers e desenvolvedores usam o checklist.

### V2

1. **Precisão.** Ampliar os exemplos de tipografia e espaçamento, repetir as análises e medir divergências ignoradas e falsos positivos.
2. **Usabilidade.** Observar como as pessoas localizam uma diferença, interpretam a recomendação e decidem o que enviar à equipe.
3. **Compartilhamento.** Validar se um formato de exportação para o Jira reduz o trabalho de registrar as correções.

[**Experimentar o Visual Design QA**](https://visual-design-qa.netlify.app/)
