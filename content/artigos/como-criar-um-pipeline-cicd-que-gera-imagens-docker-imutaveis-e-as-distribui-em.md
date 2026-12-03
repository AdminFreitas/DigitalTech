---
title: "Pipeline CI/CD com Docker imutável e Notary v2"
slug: "como-criar-um-pipeline-cicd-que-gera-imagens-docker-imutaveis-e-as-distribui-em"
category: "Cloud e DevOps"
description: "Guia prático para criar um pipeline CI/CD que gera imagens Docker imutáveis, assina com Notary v2 e publica em um OCI Registry."
date: "2026-12-03 21:00:08.971386+00:00"
readTime: "3"
image: "https://images.unsplash.com/photo-1507823690283-48b0929e727b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8M3x8Y3JpYXIlMjBwaXBlbGluZSUyMENJJTJGQ0QlMjBnZXJhJTIwaW1hZ2Vuc3xlbnwwfDB8fHwxNzk2MzMxNDM1fDA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Pipeline CI/CD com Docker imutável e Notary v2"
imageAuthor: "Quinten de Graaf"
---

## Introdução

Neste artigo, vamos montar passo a passo um pipeline de Integração Contínua e Entrega Contínua (CI/CD) que:

1. Constrói imagens Docker **imutáveis** a partir de um Dockerfile versionado.  
2. Assina essas imagens usando **Notary v2** (implementação da especificação `OCI Image Format` com suporte a assinatura por chave).  
3. Publica as imagens assinadas em um **OCI Registry** (por exemplo, um registro Docker compatível com o padrão OCI).

O objetivo é garantir que apenas artefatos verificáveis e não alteráveis cheguem ao ambiente de produção, reduzindo riscos de supply‑chain attacks.

---

## Conceitos básicos

- **Imutabilidade**: Cada build gera uma imagem cujo identificador (digest) é determinado exclusivamente pelo seu conteúdo. Qualquer mudança no Dockerfile ou nos arquivos de contexto produz um novo digest.  
- **OCI Registry**: Repositório que armazena artefatos no formato OCI (Open Container Initiative). Compatível com Docker Hub, GitHub Container Registry, Azure Container Registry, etc.  
- **Notary v2**: Implementação da especificação `OCI Signature` que permite assinar imagens com chaves criptográficas. As assinaturas ficam armazenadas como objetos separados no mesmo registro.  
- **CI/CD**: Conjunto de ferramentas que automatizam a construção, teste e entrega de software.

---

## Pré‑requisitos

| Item               | Descrição                                                                 |
|--------------------|---------------------------------------------------------------------------|
| Repositório de código | Git (GitHub, GitLab, Bitbucket, etc.)                                   |
| Runner de CI       | GitHub Actions, GitLab CI, Jenkins ou outro executor compatível           |
| Docker Engine      | Versão >= 20.10 (necessária para `docker buildx`)                         |
| Notary v2 client   | `oras` ou `notation` (ambos suportam assinatura OCI)                     |
| OCI Registry       | Registro que suporte a API de assinatura (ex.: Docker Hub com Notary v2 habilitado, ou registro privado configurado para isso) |

Instale as ferramentas locais (exemplo para Linux):

```bash
# Docker
sudo apt-get install -y docker.io

# Buildx (geralmente já vem com Docker >= 20.10)

# Notary v2 client (usaremos notation)
curl -Lo notation https://github.com/notaryproject/notation/releases/download/v1.0.0/notation-linux-amd64
chmod +x notation && sudo mv notation /usr/local/bin/
```

---

## Arquitetura proposta

1. **Commit** →  
2. **Runner** executa **docker buildx** →  
3. **Imagem** é gerada e recebe **digest** →  
4. **Notation** assina a imagem →  
5. **Push** da imagem + assinatura para o **OCI Registry**.

---

## Passo a passo

### 1. Estrutura do repositório

```
my-app/
├─ Dockerfile
├─ src/
│  └─ ...
├─ .github/                # ou .gitlab/ci/ para GitLab CI
│   └─ workflows/
│       └─ ci.yml
└─ .notation/              # diretório opcional para chaves
```

### 2. Dockerfile minimalista (exemplo)

```Dockerfile
FROM alpine:3.18
LABEL maintainer="devops@digitaltech.com"
COPY src/ /app/
WORKDIR /app
RUN chmod +x ./run.sh
CMD ["./run.sh"]
```

> **Dica:** Use `ARG` para inserir a versão da aplicação e garantir que mudanças de código reflitam em um novo digest.

### 3. Configurando o cliente Notation

1. **Gerar par de chaves** (uma única chave por projeto costuma ser suficiente):

```bash
notation cert generate-test --key alg=rsa --size 4096 --output .notation/key.pem
```

2. **Registrar a chave no registro** (alguns registros exigem upload da chave pública):

```bash
notation key upload --key .notation/key.pem --registry myregistry.example.com
```

> **Atenção:** O passo acima varia conforme o provedor. Consulte a documentação do seu registro para saber se a chave deve ser enviada ou apenas mantida local.

### 4. Pipeline CI/CD (exemplo usando GitHub Actions)

```yaml
name: CI/CD Docker Imutável com Notary v2

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - name: Checkout do código
        uses: actions/checkout@v3

      - name: Configurar Docker Buildx
        uses: docker/setup-buildx-action@v2

      - name: Login no OCI Registry
        uses: docker/login-action@v2
        with:
          registry: myregistry.example.com
          username: ${{ secrets.REGISTRY_USER }}
          password: ${{ secrets.REGISTRY_PASS }}

      # demais etapas: build, assinatura e push
```
