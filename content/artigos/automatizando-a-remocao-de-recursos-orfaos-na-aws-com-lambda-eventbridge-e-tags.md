---
title: "Automatizando a remoção de recursos órfãos na AWS com Lambda..."
slug: "automatizando-a-remocao-de-recursos-orfaos-na-aws-com-lambda-eventbridge-e-tags"
category: "Cloud e DevOps"
description: "Guia prático para eliminar recursos não utilizados na AWS usando tags, Lambda e EventBridge."
date: "2026-12-03 20:07:46.034661+00:00"
readTime: "3"
image: "https://images.pexels.com/photos/10325707/pexels-photo-10325707.png?auto=compress&cs=tinysrgb&h=650&w=940"
imageAlt: "Automatizando a remoção de recursos órfãos na AWS com Lambda..."
imageAuthor: "U.Lucas Dubé-Cantin"
---

# Automatizando a remoção de recursos órfãos na AWS

## Introdução

Recursos provisionados sem uso – como instâncias EC2, volumes EBS, bancos de dados RDS ou buckets S3 – geram custos desnecessários e aumentam a superfície de ataque. Este artigo mostra como criar um processo totalmente automatizado que identifica e exclui recursos **órfãos** usando três serviços nativos da AWS: **Lambda**, **EventBridge** e **tags de ciclo de vida**.

## O que são recursos órfãos?

Um recurso é considerado órfão quando:

- Não está associado a nenhuma aplicação ou serviço ativo;  
- Não possui dependências que justifiquem sua existência;  
- Não recebeu nenhuma tag de “proprietário” ou “ciclo‑de‑vida” nos últimos X dias.

Esses recursos podem permanecer invisíveis em inventários manuais, mas são facilmente detectáveis por meio de **tags**.

## Estratégia baseada em tags de ciclo de vida

A abordagem recomendada consiste em:

1. **Taguear** todos os recursos com duas chaves padrão:  
   - `Owner` – identificador da equipe ou responsável.  
   - `TTL` (Time‑to‑Live) – data ISO 8601 que indica até quando o recurso deve permanecer ativo.  
2. **Validar** periodicamente as tags. Quando a data `TTL` está no passado e o recurso não possui dependências críticas, ele é marcado como candidato à exclusão.  
3. **Acionar** uma função Lambda que executa a remoção segura.

Essa estratégia permite que equipes definam políticas de retenção sem precisar alterar o código da aplicação.

## Componentes da solução

| Serviço                | Papel                                                                                           |
|------------------------|-------------------------------------------------------------------------------------------------|
| **EventBridge**        | Agenda a execução (ex.: diariamente às 02:00 UTC) e pode filtrar eventos de criação/alteração de tags. |
| **Lambda**             | Código que lista recursos, avalia as tags `TTL` e, se necessário, chama as APIs de exclusão.    |
| **IAM**                | Política mínima necessária para que a função Lambda liste e delete recursos nos serviços‑alvo. |
| **AWS Config (opcional)** | Mantém histórico de alterações de recursos, útil para auditoria antes da exclusão.            |

## Passo a passo

### 1. Definir a política de tags

```json
{
  "TagKey": "TTL",
  "TagValue": "2024-12-31T23:59:59Z"
}
```

*Todas as equipes devem aplicar essa tag ao criar recursos. Pode‑se usar **AWS Service Catalog** ou **CloudFormation** para impor a tag automaticamente.*

### 2. Criar a regra do EventBridge

1. Acesse o console do EventBridge → **Rules** → **Create rule**.  
2. Nome: `OrphanResourceCleanupSchedule`.  
3. **Schedule pattern**: `cron(0 2 * * ? *)` (executa diariamente às 02:00 UTC).  
4. Target: a função Lambda que será criada no próximo passo.

### 3. Implementar a função Lambda

A seguir, um exemplo em Python 3.9 que verifica EC2, EBS e S3. O código pode ser expandido para RDS, DynamoDB, etc.

```python
import boto3
import os
from datetime import datetime, timezone

# Clientes AWS
ec2 = boto3.client('ec2')
s3 = boto3.client('s3')

TTL_TAG = 'TTL'

def lambda_handler(event, context):
    now = datetime.now(timezone.utc)
    _cleanup_ec2(now)
    _cleanup_s3(now)
    return {'status': 'completed'}

def _is_expired(tags, now):
    for t in tags:
        if t['Key'] == TTL_TAG:
            try:
                ttl = datetime.fromisoformat(t['Value']).replace(tzinfo=timezone.utc)
                return ttl < now
            except ValueError:
                # formato inválido – considerar expirado para evitar custos
                return True
    return False

def _cleanup_ec2(now):
    # Instâncias EC2
    reservations = ec2.describe_instances()['Reservations']
    for r in reservations:
        for i in r['Instances']:
            instance_id = i['InstanceId']
            tags = i.get('Tags', [])
            if _is_expired(tags, now) and i['State']['Name'] == 'stopped':
                print(f'Deleting EC2 {instance_id}')
                ec2.terminate_instances(InstanceIds=[instance_id])
    # Volumes EBS não anexados
    volumes = ec2.describe_volumes(Filters=[{'Name': 'status', 'Values': ['available']}])['Volumes']
    for v in volumes:
        if _is_expired(v.get('Tags', []), now):
            vol_id = v['VolumeId']
            print(f'Deleting EBS volume {vol_id}')
            ec2.delete_volume(VolumeId=vol_id)

def _cleanup_s3(now):
    s3_client = boto3.client('s3')
    for bucket in s3_client.list_buckets()['Buckets']:
        bucket_name = bucket['Name']
        # Obter tags do bucket
        try:
            tag_set = s3_client.get_bucket_tagging(Bucket=bucket_name)['TagSet']
        except s3_client.exceptions.NoSuchTagSet:
            continue
        if _is_expired(tag_set, now):
            print(f'Deleting S3 bucket {bucket_name}')
            # Primeiro remover objetos
            paginator = s3_client.get_paginator('list_object_versions')
            for page in paginator.paginate(Bucket=bucket_name):
                delete_markers = page.get('DeleteMarkers', [])
                versions = page.get('Versions', [])
                objects = [{'Key': o['Key'], 'VersionId': o['VersionId']} for o in delete_markers + versions]
                if objects:
                    s3_client.delete_objects(Bucket=bucket_name
