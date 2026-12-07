---
title: "Como habilitar Row-Level Security no PostgreSQL"
slug: "implementando-row-level-security-no-postgresql-para-controle-de-acesso-por-atrib"
category: "Banco de Dados"
description: "Aprenda passo a passo a ativar Row-Level Security no PostgreSQL, criar funções de verificação e políticas de acesso por atributos como departamento ou região."
date: "2026-12-07 22:54:26.178531+00:00"
readTime: "2"
image: "https://images.unsplash.com/photo-1643000867361-cd545336249b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8Nnx8SW1wbGVtZW50YW5kbyUyMFJvdyUyMExldmVsJTIwU2VjdXJpdHklMjBQb3N0Z3JlU1FMfGVufDB8MHx8fDE3OTY2ODQwNjJ8MA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Como habilitar Row-Level Security no PostgreSQL"
imageAuthor: "Deng Xiang"
---

## Conceito

Row-Level Security (RLS) permite que o PostgreSQL filtre linhas de uma tabela com base no usuário que executa a consulta. Cada linha pode ser visível ou não, conforme regras definidas em políticas que utilizam atributos como departamento, região ou nível de privilégio.

## Pré‑requisitos

- PostgreSQL 12 ou superior (versões antigas podem ter limitações).  
- Usuário com permissões de superuser ou dono da tabela.  
- Estrutura de tabela contendo coluna(s) que identifiquem o atributo de controle (por exemplo, `departamento_id`).

## Configurando RLS

### 1. Habilitar RLS na tabela

```sql
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;
```

### 2. Definir função de verificação

A função deve retornar `true` quando a linha for permitida ao usuário corrente. Utiliza a variável de sessão `current_setting('app.user_id')` ou `session_user`.

```sql
CREATE OR REPLACE FUNCTION verifica_acesso_documento()
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN documentos.departamento_id = current_setting('app.departamento_id')::int;
END;
$$;
```

A função pode ser adaptada para combinar vários atributos (região, nível de acesso, etc.).

### 3. Criar política

```sql
CREATE POLICY politica_departamento
ON documentos
FOR SELECT USING (verifica_acesso_documento());
```

A cláusula `FOR SELECT` controla leituras; podem ser adicionadas políticas `FOR INSERT`, `FOR UPDATE` e `FOR DELETE` com condições adequadas.

### 4. Configurar parâmetro de sessão

Antes de cada conexão, a aplicação deve definir o atributo que será usado nas políticas:

```sql
SET app.departamento_id = '3';
```

Isso garante que o filtro seja aplicado dinamicamente ao usuário autenticado.

### 5. Testar o comportamento

```sql
-- Usuário do departamento 3
SET app.departamento_id = '3';
SELECT * FROM documentos LIMIT 5;   -- retorna apenas linhas do dept. 3

-- Usuário do departamento 5
SET app.departamento_id = '5';
SELECT * FROM documentos LIMIT 5;   -- linhas diferentes ou nenhuma
```

Se a política estiver correta, o usuário nunca verá registros de outros departamentos.

## Boas práticas

- **Mantenha a coluna de controle indexada** para evitar degradação de desempenho.  
- **Limite o uso de funções voláteis** nas políticas; funções simples e determinísticas são mais eficientes.
