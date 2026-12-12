---
title: "Como prevenir thundering herd em APIs Node.js com Redis e Lua"
slug: "prevenindo-o-thundering-herd-em-apis-nodejs-com-redis-e-scripts-lua"
category: "Programacao"
description: "Aprenda a usar Redis como cache distribuído e scripts Lua para limitar chamadas simultâneas, evitando o thundering herd e melhorando a latência das APIs Node.js."
date: "2026-12-12 02:31:32.060879+00:00"
readTime: "1"
image: "https://images.unsplash.com/photo-1675557009317-bb59e35aba82?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8OXx8UHJldmVuaW5kbyUyMHRodW5kZXJpbmclMjBoZXJkJTIwQVBJcyUyME5vZGUuanN8ZW58MHwwfHx8MTc5NzA0MjY4N3ww&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Como prevenir thundering herd em APIs Node.js com Redis e Lua"
imageAuthor: "Jonathan Kemper"
---

## O que é thundering herd

Quando múltiplas instâncias da mesma API recebem, quase simultaneamente, requisições que exigem um recurso caro (consulta ao banco, cálculo intensivo, chamada externa), todas tentam executar a operação ao mesmo tempo. O efeito acumulado sobre o backend pode sobrecarregá‑lo, gerando latência alta ou falhas. Esse padrão recebe o nome de *thundering herd*.

## Cache distribuído como barreira

Redis, por ser um datastore em memória com latência de microssegundos, funciona como um ponto de sincronização entre as instâncias. Ao armazenar o resultado de uma operação cara em uma chave com tempo de vida curto, as requisições subsequentes leem o valor já calculado e evitam.
