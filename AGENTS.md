# Visual Design QA

- Preserve os textos em português do Brasil e a distinção entre referência A e implementação B.
- Edite os arquivos em public. A pasta dist é recriada a cada build.
- Mantenha a comparação local funcional e preserve a confirmação de ajustes sugeridos.
- Nunca inclua credenciais, dados pessoais ou capturas corporativas no projeto. Uma futura integração externa deve usar uma função no servidor e consentimento antes de enviar imagens.
- Ao alterar dependências, atualize o lockfile e confira as licenças distribuídas.
- Execute npm ci e npm run build. Confira docs/validacao.md e registre os cenários testados e os pendentes.
- Trabalhe em branch separada. Aguarde autorização para integrar à main ou publicar.
