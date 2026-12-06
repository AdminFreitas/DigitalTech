---
title: "Observabilidade em Lambda AWS com OpenTelemetry e ADOT"
slug: "observabilidade-completa-em-aplicacoes-serverless-na-aws-com-opentelemetry-e-ado"
category: "Cloud e DevOps"
description: "Aprenda a instrumentar funções Lambda na AWS usando OpenTelemetry e o AWS Distro for OpenTelemetry (ADOT) para coletar e correlacionar logs, métricas e traces em um único fluxo."
date: "2026-12-06 17:55:40.697043+00:00"
readTime: "5"
image: "https://images.pexels.com/photos/14757019/pexels-photo-14757019.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
imageAlt: "Observabilidade em Lambda AWS com OpenTelemetry e ADOT"
imageAuthor: "Jan van der Wolf"
---

A observabilidade de uma aplicação serverless na AWS se resolve instrumentando o código com o OpenTelemetry SDK, exportando os sinais para uma camada de coleta que roda fora do tempo de execução da função e correlacionando logs, métricas e traces por um identificador comum. O AWS Distro for OpenTelemetry, conhecido como ADOT, é a distribuição do OpenTelemetry mantida pela AWS para essa coleta. Ele não substitui a instrumentação: apenas padroniza o que já foi emitido e o encaminha para destinos como o Amazon CloudWatch e o AWS X-Ray.

O ponto de partida é entender por que o modelo serverless exige uma arquitetura de coleta diferente da de servidores fixos. Em uma máquina virtual, um agente fica residente, acumula dados em memória e envia lotes periodicamente. Já uma função Lambda é congelada após a execução e pode ser destruída, o que torna arriscado depender de um processo em segundo plano para fazer o flush dos dados no fim da invocação.

## O que cada sinal representa

Logs são registros textuais de eventos, com timestamps e campos estruturados. Métricas são medidas numéricas agregadas ao longo do tempo, como contagem de invocações ou duração de um trecho de código. Traces descrevem o caminho de uma requisição por diferentes componentes, dividido em spans, que são unidades de operação com início, fim e atributos.

A correlação entre eles acontece por meio de dois campos de contexto: o trace ID, que identifica a requisição inteira, e o span ID, que identifica a operação específica. Quando o log carrega esses identificadores, é possível sair de um gráfico de latência, abrir o trace correspondente e chegar ao log exato daquela execução. Sem essa propagação, os três sinais continuam existindo, mas permanecem isolados.

## Instrumentação: SDK e auto-instrumentação

O OpenTelemetry oferece duas formas de gerar sinais. A auto-instrumentação, disponível em bibliotecas de agentes para linguagens como Java, Python, Node.js e Go, captura automaticamente operações comuns, como requisições HTTP de saída e chamadas a serviços de banco de dados. A instrumentação manual, feita com chamadas explícitas ao SDK, cobre o que é específico do domínio da aplicação.

Na prática, a combinação costuma ser a mais útil. A auto-instrumentação entrega cobertura imediata das dependências externas; os spans manuais descrevem etapas internas relevantes, como a validação de um payload ou a gravação em uma tabela.

Um detalhe que afeta diretamente a confiabilidade dos traces é a propagação de contexto entre serviços. O formato W3C Trace Context, transportado no cabeçalho `traceparent`, é o padrão interoperável. Uma fila do Amazon SQS, por exemplo, exige que o contexto seja explicitamente injetado na mensagem no lado do produtor e extraído no consumidor; sem isso, o trace se quebra em duas partes sem relação aparente.

## O papel do ADOT

O ADOT é uma distribuição do OpenTelemetry que reúne o collector e instrumentações validadas para uso com os serviços da AWS. A existência de uma distribuição oficial responde a uma necessidade prática: configurações de exportação, formatos de log e integrações de rede precisam funcionar de forma previsível dentro do ambiente da AWS, e manter isso em uma distribuição própria reduz a superfície de erro.

Vale distinguir o OpenTelemetry do ADOT. O primeiro é o projeto e o conjunto de especificações e bibliotecas; o segundo é uma embalagem específica, com versão própria e ciclo de atualização próprio. Código instrumentado com o SDK do OpenTelemetry funciona independentemente do collector utilizado, o que preserva a portabilidade caso a aplicação venha a ser executada fora da AWS.

## Onde executar o collector

A execução do collector junto da função tem uma restrição de arquitetura. Camadas do Lambda, que são o mecanismo usual para distribuir o binário do ADOT, não permitem anexar uma camada a uma função que já use container image; nesse cenário, o collector precisa ser incluído na própria imagem. Essa limitação decorre do modelo de camadas e não deve ser tratada como uma falha da ferramenta.

O collector também não fica residente entre invocações de forma confiável, já que o ambiente de execução pode ser congelado ou recriado. Por isso, a configuração relevante é a que define envio por lote com intervalo curto e um modo de operação compatível com o ciclo de vida da função. Documente o comportamento observado na sua aplicação antes de assumir que nenhum dado se perde, e trate a perda eventual de amostras como hipótese a ser medida, não como certeza.

Quando a função apenas repassa dados, uma alternativa é o Lambda Exporter do OpenTelemetry, que envia sinais a um endpoint OTLP externo. A escolha entre essa opção e o collector local depende de onde os dados precisam ser processados e de quais transformações são necessárias antes do envio.

## Configuração do collector

O collector é descrito por um arquivo YAML dividido em seções de pipeline. O trecho abaixo é um ponto de partida mínimo para receber sinais em OTLP e enviá-los ao CloudWatch e ao X-Ray.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:
    timeout: 1s
    send_batch_size: 512
  memory_limiter:
    check_interval: 1s
    limit_percentage: 75

 exporters:
  awsxray:
  awscloudwatchlogs:
    log_group_name: /otlp/application

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [awsxray]
    metrics:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [awscloudwatchlogs]
    logs:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [awscloudwatchlogs]
```

O receiver OTLP aceita dados em gRPC e HTTP, o que permite escolher o protocolo conforme o suporte da linguagem. O processador memory_limiter controla o uso de memória do collector e deve aparecer primeiro na cadeia; o processador batch agrupa envios e reduz o número de chamadas de rede. A ordem dos processadores importa, e alterá-la sem necessidade costuma introduzir instabilidade difícil de diagnosticar.

Ajuste os valores de intervalo e tamanho de lote ao volume real da aplicação. Um intervalo muito longo aumenta o risco de o ambiente ser congelado antes do envio; um lote muito grande consome memória em funções com limites apertados.

## Métricas: o que o Lambda expõe

A separação entre métricas de infraestrutura e métricas de aplicação evita expectativas incorretas. O CloudWatch já publica métricas da função, entre elas invocações, erros, duração
