---
title: "Identificando domínios de phishing com DNS público e Certificate Transparency"
slug: "identificando-dominios-de-phishing-com-dns-publico-e-certificate-transparency"
category: "Submundo Digital"
description: "Saiba como combinar dados de DNS passivo e logs CT para detectar sites de phishing. Veja como cruzar registros DNS e certificados TLS."
date: "2026-12-26 14:15:57.798161+00:00"
readTime: "3"
image: "https://raw.githubusercontent.com/AdminFreitas/digitaltech/main/public/images/covers/identificando-dominios-de-phishing-com-dns-publico-e-certificate-transparency.jpg"
imageAlt: "Capa editorial sobre Identificando domínios de phishing com DNS público e Certificate Transparency"
imageQuery: "Investigação Digital: Como identificar domínios de phishing usando registros DNS públicos e Certificate Transparency"
imageAuthor: "DigitalTech"
imageSource: "DigitalTech — arte editorial local emergencial"
---

## Conceitos básicos

- **DNS público (Passive DNS)**: coleta anonimizada de consultas DNS de servidores recursivos ao redor do mundo, armazenando tipos de registros como IPs, domínios, servidores de nomes e nomes canônicos. Essa base permite mapear conexões entre diferentes recursos da internet e analisar a atividade histórica de um domínio. \([1]\)
- **Certificate Transparency (CT)**: sistema de logs públicos que registra a emissão de certificados TLS. Cada certificado emitido por uma autoridade certificadora (CA) deve ser submetido a um ou mais logs CT, possibilitando auditoria e detecção de emissões suspeitas. O protocolo está definido na RFC 9162 \([2]\) e é exigido pelos navegadores modernos \([3]\). O Censys Platform reúne certificados coletados a partir de logs CT, oferecendo busca por impressão digital, emissor e outros atributos \([4]\).

## Estratégia de correlação

1. **Obter domínios suspeitos**: fontes típicas incluem listas de novos registros ou alertas de ameaças.
2. **Consultar o Passive DNS**: use a API do Spamhaus para recuperar histórico de endereços IP associados ao domínio, nomes de servidores autoritativos e eventuais registros CNAME. Identifique padrões como: mudança frequente de IP, uso de intervalos de IP pertencentes a provedores de “bullet‑proof hosting” ou coincidência com IPs já associados a campanhas de phishing.
3. **Buscar certificados nos logs CT**: consulte o conjunto de certificados da Censys (que sincroniza com logs CT, incluindo os operados pela Let’s Encrypt – Sycamore, Willow, etc.) para verificar se o domínio possui um certificado TLS emitido. Analise atributos do certificado: data de emissão, autoridade certificadora, presença de SCTs (Signed Certificate Timestamps) que comprovam a inclusão em logs CT.
4. **Correlacionar indicadores**: um domínio que resolve para um IP usado em campanhas conhecidas **e** possui um certificado recém‑emitido (por exemplo, emitido no mesmo dia da primeira resolução) é um forte candidato a phishing. A ausência de SCTs ou a presença de um certificado emitido por uma CA não listada nos logs CT pode indicar tentativa de bypass de verificação de confiança.

## Exemplo ilustrativo

- **Domínio analisado**: `login‑secure‑bank.com`
- **Passive DNS** revela que, a partir de 2024‑10‑01, o domínio aponta para `185.62.190.23`, o mesmo IP que hospedou mais de 3 000 domínios identificados em estudo da Spamhaus como phishing.
- **Consulta ao Censys** mostra um certificado TLS emitido por Let’s Encrypt em 2024‑10‑02, com SCTs válidos nos logs Sycamore.
- **Conclusão**: a coincidência de IP e a emissão recente de certificado sugerem que o domínio está sendo usado para phishing de instituições bancárias.

## Limitações e boas práticas

- Nem todo phishing utiliza HTTPS; domínios sem certificado não aparecem nos logs CT.
- Cobertura do Passive DNS depende da participação de servidores recursivos; alguns registros podem estar ausentes.
- A análise deve ser complementada por outras fontes (por exemplo, reputação de IPs, listas de bloqueio) para reduzir falsos positivos.

## Fontes consultadas

- [Certificate Transparency (CT) Logs](https://letsencrypt.org/docs/ct-logs/) — 2026-09-04
- [Blog | Supporting researchers: How Passive DNS enabled a study into abuse of newly registered domains for phishing | Spamhaus Technology](https://www.spamhaus.com/resource-center/supporting-researchers-with-passive-dns/) — 2025-03-18
- [Certificate Transparency Version 2.0](https://www.rfc-editor.org/rfc/rfc9162.html) — 1997-03-26
- [Platform Certificate Dataset](https://docs.censys.com/docs/platform-certificate-dataset) — 2026-12-01
- [Certificate Transparency](https://chromium.googlesource.com/chromium/src/+/master/net/docs/certificate-transparency.md) — 2026-01-01
