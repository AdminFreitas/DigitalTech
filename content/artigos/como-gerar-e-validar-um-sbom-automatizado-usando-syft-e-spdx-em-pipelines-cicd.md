---
title: "Como gerar e validar SBOM automatizado com Syft e SPDX"
slug: "como-gerar-e-validar-um-sbom-automatizado-usando-syft-e-spdx-em-pipelines-cicd"
category: "Open Source"
description: "Aprenda passo a passo a gerar um SBOM em formato SPDX usando a ferramenta open source Syft e a validar automaticamente em pipelines CI/CD."
date: "2026-12-03 20:50:57.089576+00:00"
readTime: "4"
image: "https://images.pexels.com/photos/6627939/pexels-photo-6627939.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
imageAlt: "Como gerar e validar SBOM automatizado com Syft e SPDX"
imageAuthor: "kaboompics"
---

## Por que SBOM deixou de ser opcional

Um SBOM (Software Bill of Materials) e um inventário legível por máquina dos componentes que formam um software: bibliotecas, pacotes, versoes e, dependendo da ferramenta, arquivos e camadas de container. A ideia e simples: assim como a lista de ingredientes de um produto industrial, o SBOM descreve o que existe dentro do artefato entregue.

A utilidade pratica aparece quando surge uma vulnerabilidade em uma dependencia comum. Sem inventario, a pergunta "estamos afetados?" vira uma investigacao manual. Com SBOM, essa pergunta passa a ser uma consulta.

Este artigo cobre um caminho concreto e reproduzivel: gerar o SBOM com o Syft, no formato SPDX, e validar sua presenca e consistencia dentro de um pipeline CI/CD.

## Conceitos que voce precisa dominar antes

### O que e o Syft

O Syft e uma ferramenta open source de analise de artefatos. Ele inspeciona imagens de container, sistemas de arquivos e diretorios e identifica componentes instalados. A saida pode ser serializada em varios formatos, entre eles SPDX JSON, CycloneDX e formatos tabulares para leitura humana.

### O que e SPDX

SPDX (Software Package Data Exchange) e um padrao de documentacao de SBOM mantido por uma organizacao de padronizacao tecnica. Ele define campos, relacoes entre componentes e regras de nomenclatura. Na pratica, e um contrato: ferramentas diferentes conseguem ler o mesmo arquivo porque compartilham o mesmo esquema.

Uma comparacao util: o Syft e a camera que fotografa o inventario; o SPDX e o formato da foto que qualquer laboratorio consegue revelar.

### O que muda em CI/CD

Em pipeline, o SBOM precisa ser gerado de forma automatica, versionado como artefato e validado. Gerar sem validar cria a ilusao de controle. Validar sem falhar o pipeline quando algo esta errado cria um controle que ninguem respeita.



## Passo 1: instalar o Syft no ambiente de CI

O Syft e distribuido como binario unico para Linux, macOS e Windows, alem de imagens de container. Em CI, o mais comum e fixar a versao para evitar mudancas silenciosas de saida.

Exemplo de instalacao em um runner Linux:

```bash
curl -sSfL https://get.syft.dev | sh -s -- -b /usr/local/bin v1.0.0
```

Se o ambiente tiver restricao de rede, prefira baixar o binario de uma fonte interna controlada e coloca-lo em cache. Fixar versao e uma decisao de engenharia, nao um detalhe.

## Passo 2: gerar o SBOM em SPDX JSON

O formato SPDX JSON e o mais pratico para automacao, porque e legido por humanos e por ferramentas.

Para uma imagem de container:

```bash
syft image minha-aplicacao:1.4.2 -o spdx-json=sbom.spdx.json
```

Para um diretorio de codigo-fonte:

```bash
syft dir:. -o spdx-json=sbom.spdx.json
```

Para um arquivo de container exportado:

```bash
syft docker-archive:imagem.tar -o spdx-json=sbom.spdx.json
```

O que esperar na saida: um documento JSON com identificacao do documento, informacoes de criacao, lista de pacotes com nome e versao, e relacoes entre pacotes e o artefato raiz.

## Passo 3: validar o SBOM gerado

Validar significa responder tres perguntas: o arquivo existe, o arquivo e um SPDX valido, e o arquivo representa o artefato certo.

### Validacao estrutural minima

Sem ferramentas extras, da para checar o essencial com um parser JSON:

```bash
python3 -c "import json,sys; d=json.load(open('sbom.spdx.json')); print(d['spdxVersion'], len(d.get('packages',[])))"
```

Isso confirma que o JSON e parseavel, informa a versao do SPDX e conta os pacotes. Se a contagem for zero em um build que deveria ter dependencias, algo falhou silenciosamente.

### Validacao com ferramenta dedicada

Ferramentas de validacao de SPDX, como as mantidas pelo proprio projeto do padrao, aplicam regras mais ricas: campos obrigatorios, formato de identificadores e consistencia de relacoes. O comando exato varia conforme a ferramenta e a versao escolhida; o importante e que a etapa exista e nao seja pulada.

### Validacao de relevancia

Este e o ponto que mais gera falso senso de seguranca. Um SBOM pode ser perfeitamente valido e ainda assim descrever o artefato errado. Duas checagens simples resolvem a maior parte dos casos:

- conferir se o nome e a versao do artefato raiz batem com o build atual
- conferir se a contagem de pacotes e maior que zero e compativel com a imagem esperada

## Passo 4: integrar ao pipeline

Um trecho conceitual de pipeline, em YAML generico:

```yaml
stages:
  - build
  - sbom
  - validate

build:
  stage: build
  script:
    - docker build -t minha-aplicacao:$CI_COMMIT_SHA .

sbom:
  stage: sbom
  script:
    - syft image minha-aplicacao:$CI_COMMIT_SHA -o spdx-json=sbom.spdx.json
  artifacts:
    paths:
      - sbom.spdx.json
    expire_in: 30 days

validate:
  stage: validate
  script:
    - python3 -c "import json; d=json.load(open('sbom.spdx.json')); assert d['spdxVersion'].startswith('SPDX-'); assert len(d['packages'])>0"
```

O principio e: gerar cedo, publicar como artefato e barrar o pipeline se a validacao falhar.

## Boas praticas que evitam retrabalho

- Fixe a versao do Syft e registre-a junto do SBOM.
- Gere o SBOM a partir do mesmo artefato que sera publicado, nao de um rebuild diferente.
- Guarde o SBOM com o mesmo versionamento do artefato.
- Trate falha de validacao como falha de build, nao como aviso.
- Revise a saida em formato legivel pelo menos uma vez por mudanca grande de dependencias.

## Limites que precisam ficar claros

O Syft identifica o que consegue reconhecer. Componentes sem metadados, codigo embarcado e dependencias obtidas em tempo de execucao podem aparecer de forma incompleta. Isso nao e defeito do formato SPDX; e uma limitacao de visibilidade que vale registrar.

Tambem e importante separar inventario de risco. O SB
