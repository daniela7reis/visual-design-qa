# Beta temporário

A URL pública e o PR 2 usam o mesmo relógio do servidor e o mesmo controle de cota. Apenas esses dois endereços são permitidos. A IA é desabilitada em 21/12/2026 às 03:00 UTC. A função também bloqueia o envio nesse instante em páginas abertas. Uma requisição enviada anteriormente pode terminar depois do prazo.

Com a chave ausente ou curta demais, geolocalização indisponível ou fora do Brasil, a aplicação inicia em modo local. O visitante declara maioridade e uso profissional. A geolocalização é aproximada. O limite por navegador não identifica pessoas.

A reserva usa Netlify Blobs com leitura forte e gravação condicional. Limites diários no horário de Brasília: cinco avaliações por identificador do navegador, quinze por IP para acomodar redes compartilhadas e cem chamadas do Gemini no total. Cada avaliação tem até cinco lotes de quatro recortes. A reserva ocorre antes da chamada e inclui tentativas com falha. As cotas do provedor podem ser menores. O contador guarda apenas totais e identificadores HMAC por dia. O novo dia substitui o anterior na primeira reserva. Não há armazenamento de capturas pelo código da aplicação.

Na conclusão, remover a chave da Netlify e revogá-la no provedor se for exclusiva deste projeto. Revisar também versões antigas de prévia antes de compartilhar acessos. Não mesclar contribuições sem revisão. O cabeçalho noindex é uma solicitação a buscadores, não uma restrição de acesso.
