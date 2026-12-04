---
title: "Como implementar e monitorar politicas DMARC, SPF e DKIM para..."
slug: "como-implementar-e-monitorar-politicas-dmarc-spf-e-dkim-para-prevenir-spoofing-e"
category: "Ciberseguranca"
description: "Guia pratico para configurar SPF, DKIM e DMARC e monitorar a autenticacao de e-mail corporativo."
date: "2026-12-04 18:01:05.065353+00:00"
readTime: "4"
image: "https://images.unsplash.com/photo-1552581318-fd170382a23a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8N3x8aW1wbGVtZW50YXIlMjBtb25pdG9yYXIlMjBwb2xpdGljYXMlMjBETUFSQyUyMFNQRnxlbnwwfDB8fHwxNzk2NDA3MjYwfDA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Como implementar e monitorar politicas DMARC, SPF e DKIM para..."
imageAuthor: "Alberto Duo"
---

O e-mail continua sendo um dos vetores mais usados para fraude e engenharia social. Spoofing, que e a falsificacao do remetente, permite que um atacante envie mensagens aparentando vir do seu dominio. A defesa tecnica mais consolidada para esse problema combina tres mecanismos complementares: SPF, DKIM e DMARC.

Este artigo explica o papel de cada um, como implementa-los em ordem correta e como monitorar os resultados ao longo do tempo. O foco e pratico e aplicavel a praticamente qualquer ambiente corporativo.

## O que cada mecanismo faz

Uma comparacao util e pensar em uma carta fisica. O SPF verifica se a maquina que envia a carta tem autorizacao para usar aquele endereco de remetente. O DKIM e um selo lacrado que prova que o conteudo nao foi alterado. O DMARC e a regra da recepcao que diz o que fazer quando o selo ou a autorizacao nao batem.

### SPF (Sender Policy Framework)

O SPF publica, em um registro DNS do tipo TXT, a lista de servidores autorizados a enviar e-mail em nome do dominio. O servidor receptor consulta essa lista e decide se o IP de origem e legitimo.

### DKIM (DomainKeys Identified Mail)

O DKIM usa criptografia assimetrica. O servidor de envio assina a mensagem com uma chave privada, e o receptor valida a assinatura usando a chave publica publicada no DNS. Isso garante integridade do conteudo e autenticidade da origem.

### DMARC (Domain-based Message Authentication, Reporting and Conformance)

O DMARC alinha os resultados de SPF e DKIM com o dominio visivel no cabecalho From. Ele tambem define uma politica de tratamento (nenhuma, quarentena ou rejeicao) e habilita relatorios de monitoramento.

## Por que os tres precisam trabalhar juntos

SPF e DKIM sozinhos reduzem spoofing, mas nao dizem ao receptor o que fazer quando a autenticacao falha, nem protegem de forma confiavel o dominio visivel. O DMARC conecta os dois e fecha essa lacuna ao exigir alinhamento com o From.

Sem DMARC, um atacante pode explorar dominios que nao publicam politica. Com DMARC em modo de rejeicao, mensagens nao autenticadas tendem a ser bloqueadas antes de chegar aos usuarios.

## Passo a passo de implementacao

A ordem importa. Comecar em modo de rejeicao sem inventario pode derrubar e-mails legitimos. Siga esta sequencia.

### 1. Inventarie todos os envios

Liste todos os servicos que enviam e-mail pelo seu dominio: provedor corporativo, ferramentas de marketing, suporte, faturamento, aplicacoes internas e servicos de terceiros. Esse inventario evita que configuracoes bloqueiem envios legitimos.

### 2. Configure o SPF

Publique um registro TXT com os IPs e servicos autorizados. Mantenha o registro enxuto, pois ha limite de 10 consultas DNS no processo de resolucao do SPF.

Exemplo de registro SPF:

```
v=spf1 include:_spf.provedor-exemplo.com ip4:203.0.113.10 -all
```

O qualificador no final define a acao para origens nao autorizadas. Use `~all` (softfail) durante a implantacao e evolua para `-all` (hardfail) quando o inventario estiver confiavel.

### 3. Ative o DKIM

Gere um par de chaves no seu provedor de envio, publique a chave publica no DNS e habilite a assinatura. Use chaves de pelo menos 2048 bits e planeje rotacao periodica com seletores diferentes.

Exemplo de registro DKIM publico (formato ilustrativo):

```
seletor2026._domainkey.dominio-exemplo.com. TXT "v=DKIM1; k=rsa; p=CHAVE_PUBLICA_BASE64"
```

### 4. Publique o DMARC em modo de monitoramento

Comece com politica `none` para coletar relatorios sem bloquear nada.

Exemplo de registro DMARC inicial:

```
_dmarc.dominio-exemplo.com. TXT "v=DMARC1; p=none; rua=mailto:dmarc@dominio-exemplo.com; ruf=mailto:forense@dominio-exemplo.com; pct=100; adkim=r; aspf=r"
```

### 5. Analise os relatorios e ajuste

Apos algumas semanas de dados, corrija alinhamentos quebrados e entao avance para `quarantine` e, por fim, `rejeicao`.

```
_dmarc.dominio-exemplo.com. TXT "v=DMARC1; p=reject; rua=mailto:dmarc@dominio-exemplo.com; pct=100; adkim=s; aspf=s"
```

## Monitoramento continuo

A autenticacao nao e configurar e esquecer. O monitoramento revela envios nao inventariados, tentativas de spoofing e falhas de alinhamento.

Pontos de atencao na analise:

- Volume de mensagens que falham SPF ou DKIM e sua origem.
- IPs de terceiros enviando pelo seu dominio sem autorizacao.
- Quebras de alinhamento apos mudancas em provedores.
- Evolucao do `pct` e da politica ao longo do tempo.

Os relatorios DMARC agregados (rua) chegam em formato XML e sao volumosos. E comum usar uma ferramenta de analise para transformar esses dados em visoes legiveis, mas e possivel processa-los manualmente em escala pequena.

## Erros comuns

- Publicar DMARC em rejeicao antes de mapear todos os envios.
- Exceder o limite de consultas DNS do SPF com muitos includes.
- Esquecer de rotacionar chaves DKIM.
- Ignorar os relatorios apos a implantacao.
- Alinhar apenas SPF ou apenas DKIM, sem cobrir os dois casos.

## Consideracoes finais

SPF, DKIM e DMARC formam a base tecnica contra spoofing e phishing por e-mail. A implementacao em fases, comecando em monitoramento e avancando para rejeicao, reduz o risco de quebrar entregas legitimas. O monitoramento continuo e o que mantem a protecao eficaz diante de mudancas de provedores e novas tentativas de abuso.

Observacao: este conteudo e evergreen e descreve praticas consolidadas. Detalhes de sintaxe e limites podem variar conforme a versao dos protocolos e as politicas do seu provedor; confirme sempre na documentacao tecnica vigente antes de aplicar em producao.
