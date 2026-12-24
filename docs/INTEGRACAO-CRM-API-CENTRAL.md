# Integração do formulário de contato com a API Central

## Variáveis de ambiente do site

Configurar no ambiente de execução do DigitalTech (preview e produção, separadamente):

- `DIGITALTECH_CENTRAL_API_URL`: origem HTTPS do serviço que hospeda o agente/API, sem o caminho `/api/central`.
- `LEADS_WEBHOOK_API_KEY`: mesma chave configurada no serviço da API Central em `LEADS_WEBHOOK_API_KEY`.

As duas variáveis são exclusivamente server-side. Não usar prefixo `VITE_` e não expor a chave no navegador.

## Fluxo

1. O formulário envia os campos para a Server Function `enviarContato`.
2. A Server Function valida os campos, verifica o honeypot e chama `POST /api/central/webhooks/site/lead`.
3. A chave é enviada no cabeçalho `X-API-Key`, em uma chamada server-to-server.
4. A API Central registra nome, e-mail, telefone opcional, assunto, mensagem, origem, consentimento e identificador idempotente na tabela `public.leads`.
5. O navegador só recebe confirmação após HTTP 202. Erros internos e credenciais não são expostos.

## Consentimento e proteção

- A caixa de consentimento é obrigatória e autoriza o DigitalTech a responder à mensagem.
- O campo honeypot é descartado no servidor.
- Não registrar e-mail, mensagem ou chave em logs.
- A chave deve ser diferente entre preview e produção quando possível.
- Antes de ativar em produção, configurar a URL real do serviço API e testar no preview.

## Dependências externas

O código do site pode ser integrado antes de existir uma URL pública da API. O envio real só funcionará quando o serviço API estiver implantado e as duas variáveis estiverem configuradas.
