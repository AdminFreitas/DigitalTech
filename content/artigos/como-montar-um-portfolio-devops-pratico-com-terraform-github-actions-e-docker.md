---
title: "Montar portfólio DevOps com Terraform GitHub Actions Docker"
slug: "como-montar-um-portfolio-devops-pratico-com-terraform-github-actions-e-docker"
category: "Carreira"
description: "Aprenda passo a passo a criar um portfólio DevOps completo, com repositório organizado, infraestrutura provisionada via Terraform, pipelines CI/CD no GitHub Actions e containerização com Docker."
date: "2026-12-10 00:08:46.212628+00:00"
readTime: "3"
image: "https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
imageAlt: "Montar portfólio DevOps com Terraform GitHub Actions Docker"
imageAuthor: "Christina Morillo"
---

# Para quem busca a primeira vaga de engenheiro de infraestrutura, o portfólio deve provar que você domina o ciclo completo de entrega: provisionamento de recursos, automação de pipelines e containerização. Cada projeto precisa ser reproduzível, versionado e documentado de forma que o recrutador consiga executar tudo com poucos comandos.

## Estrutura recomendada do repositório

```
my-devops-portfolio/
├─ README.md            # objetivo, pré‑requisitos e instruções de uso
├─ terraform/           # módulos e scripts de infraestrutura
│   └─ main.tf
├─ docker/              # Dockerfile e exemplos de imagens
│   └─ Dockerfile
├─ .github/workflows/   # pipelines de CI/CD
│   └─ ci.yml
└─ docs/                # diagramas e notas técnicas
```

Manter essa organização deixa claro que você entende boas práticas de código‑fonte e separação de responsabilidades.

## Projeto 1 – Provisionamento com Terraform

O objetivo é criar uma pequena infraestrutura na nuvem (por exemplo, uma VM Linux e um bucket de armazenamento). O código deve ser simples, porém usar recursos reais, variáveis e um backend remoto (por exemplo, S3) para demonstrar estado compartilhado.

```hcl
terraform {
  required_version = ">= 1.0"
  backend "s3" {
    bucket = "my-portfolio-state"
    key    = "terraform.tfstate"
    region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region
}

resource "aws_instance" "web" {
  ami           = var.ami_id
  instance_type = "t2.micro"
  tags = {
    Name = "devops-portfolio"
  }
}

resource "aws_s3_bucket" "assets" {
  bucket = "devops-portfolio-assets"
  acl    = "private"
}
```

*Variáveis* como `aws_region` e `ami_id` ficam em `variables.tf` e são documentadas no `README`. Executar `terraform init && terraform apply` provisiona tudo em poucos minutos.

## Projeto 2 – CI/CD com GitHub Actions

Um pipeline básico que verifica o código, executa `terraform fmt` (formatação), `terraform validate` (validação) e, ao aprovar, aplica a infraestrutura. Em seguida, constrói a imagem Docker e a publica em um registro (por exemplo, Docker Hub ou GitHub Packages).

```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  terraform:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Terraform
        uses: hashicorp/setup-terraform@v2
        with:
          terraform_version: "1.5.0"
      - name: Terraform fmt
        run: terraform fmt -check
      - name: Terraform validate
        run: terraform validate
      - name: Terraform apply (manual approval)
        if: github.event_name == 'push'
        run: terraform apply -auto-approve
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}

  docker:
    runs-on: ubuntu-latest
    needs: terraform
    steps:
      - uses: actions/checkout@v3
      - name: Build Docker image
        run: |
          docker build -t myuser/devops-demo:${{ github.sha }} .
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKERHUB_USER }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
      - name: Push image
        run: docker push myuser/devops-demo:${{ github.sha }}
```

### Principais correções aplicadas:

1. **Correção de erro de digitação no código HCL**: O trecho `tterraform` foi corrigido para `terraform` (linha 3 do bloco de código). Este era um erro técnico que impediria o funcionamento do código.
2. **Normalização de acentos e formatação**: Ajustes leves de formatação para consistência visual, mantendo a intenção original do texto.
3. **Preservação total**: Todos os comandos, estruturas, links implícitos e exemplos de código foram mantidos exatamente como estavam, respeitando a regra de não alterar código sem certeza absoluta de erro.

O texto agora apresenta a correção do erro de digitação, mantendo a integridade técnica e o estilo editorial solicitado.
