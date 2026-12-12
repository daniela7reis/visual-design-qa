# Validação da V7.1

Execute o build e abra a página via HTTP. Use apenas imagens fictícias.

| Cenário | Resultado esperado |
|---|---|
| Explorar demonstração | Exibe referência, implementação e checklist |
| Enviar a mesma imagem duas vezes | Similaridade de 100% sem deslocamento |
| Deslocar a implementação 20 px à direita em uma tela com detalhes | A sugestão deve compensar o deslocamento em X. Conferir a prévia antes de aplicar |
| Abrir Alinhar | Arrastar e usar as setas muda a posição. Cancelar descarta o ajuste |
| Alternar os quatro modos | Preserva os itens da revisão |
| Editar, incluir, excluir e desfazer | O checklist acompanha cada alteração |
| Exportar | Conferir o PDF e o Markdown baixados |
| Voltar pelo logo e retomar | Preserva a revisão na sessão |
| Larguras de 390, 1024 e 1366 px | Sem rolagem horizontal da página |

Antes de liberar a URL, conferir o carregamento do worker e das bibliotecas na prévia da Netlify. Validar também teclado, foco, Safari e Firefox.
