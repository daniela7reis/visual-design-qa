# Visual Design QA

Compare uma tela de referência com a implementação e gere um checklist de revisão visual em português.

A V7.1 analisa imagens no navegador. O alinhamento assistido usa OpenCV.js em um Web Worker. A similaridade mede pixels e depende da tolerância e da área comparada. As categorias são sugestões que precisam de revisão. A integração com Gemini está planejada e ainda não está ativa.

## Executar localmente

Com Node.js 22, npm e Python 3, execute na raiz do projeto

```sh
npm ci
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Abra http://127.0.0.1:8080 e escolha Explorar demonstração. Repita o build após editar os arquivos. Use um servidor HTTP para carregar o worker.

## Estrutura

- public/index.html contém as telas e os diálogos.
- public/css/app.css define a identidade e os layouts responsivos.
- public/js/app.js controla imagens, comparação, checklist e exportação.
- public/js/alignment.js calcula deslocamento e escala em segundo plano.
- build.mjs gera dist com a aplicação, OpenCV.js, Manrope, jsPDF e suas licenças.

## Netlify

O arquivo netlify.toml define o build e a pasta de publicação dist. A versão local dispensa credenciais. Conectar o projeto à Netlify e definir a branch de produção são etapas separadas. Consulte [Validação](docs/validacao.md) antes de publicar.
