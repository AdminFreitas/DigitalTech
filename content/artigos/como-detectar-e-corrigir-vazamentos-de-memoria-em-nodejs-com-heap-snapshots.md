---
title: "Como detectar e corrigir vazamentos de memória em Node.js com heap snapshots"
slug: "como-detectar-e-corrigir-vazamentos-de-memoria-em-nodejs-com-heap-snapshots"
category: "Programacao"
description: "Guia prático para identificar memory leaks em aplicações Node.js usando heap snapshots do Chrome DevTools, análise de retained size e solução de causas comuns como listeners e caches."
date: "2026-12-08 21:24:36.986970+00:00"
readTime: "3"
image: "https://images.unsplash.com/photo-1774901128281-a884cd447af5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8N3x8ZGV0ZWN0YXIlMjBjb3JyaWdpciUyMHZhemFtZW50b3MlMjBtZW0lQzMlQjNyaWElMjBOb2RlLmpzfGVufDB8MHx8fDE3OTY3NjUwNzF8MA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Como detectar e corrigir vazamentos de memória em Node.js com heap snapshots"
imageAuthor: "Bernd 📷 Dittrich"
---

Para eliminar um *memory leak* em uma aplicação Node.js, capture um heap snapshot com o Chrome DevTools, compare o consumo ao longo do tempo e localize os objetos que permanecem retidos desnecessariamente.

## Sintomas que indicam vazamento

- Uso de memória que cresce continuamente mesmo após períodos de baixa carga.  
- O processo Node.js atinge o limite de heap (por padrão ~1,5 GB) e gera `FATAL ERROR: Reached heap limit`.  
- Ferramentas de monitoramento (por exemplo, `process.memoryUsage()`) mostram aumento constante em `heapUsed`.

## Capturando heap snapshots

1. Inicie a aplicação com a flag `--inspect` ou `--inspect-brk`.  
   ```bash
   node --inspect index.js
   ```
2. Abra `chrome://inspect` no Chrome e conecte ao processo.  
3. Na aba **Memory**, selecione **Heap snapshot** e clique em **Take snapshot**.  
4. Repita o procedimento após um intervalo (por exemplo, 5 min.) ou depois de reproduzir a carga que suspeita gerar o vazamento.

## Analisando o snapshot

- **Objects**: lista de tipos de objetos e a quantidade de instâncias.  
- **Distance**: número de referências entre o objeto e a raiz do GC (garbage collector). Valores altos indicam objetos que ainda não foram coletados.  
- **Retained size**: memória que seria liberada se aquele objeto fosse coletado. Concentre‑se nos maiores valores.  
- Use o filtro **Constructor** para buscar classes suspeitas (por exemplo, `Buffer`, `Array`, `EventEmitter`).

Compare dois snapshots: selecione **Comparison** e observe quais tipos aumentaram significativamente. O crescimento inesperado revela a origem do vazamento.

## Causas recorrentes em Node.js

| Causa | Como se manifesta |
|-------|-------------------|
| Listeners não removidos | `EventEmitter` acumula callbacks após múltiplas chamadas. |
| Caches sem política de expiração | Objetos permanecem em memória indefinidamente. |
| Closures que capturam variáveis grandes | Funções internas mantêm referência a objetos externos. |
| Buffers ou streams não finalizados | Dados permanecem alocados até o `end` ou `close`. |

## Estratégias de correção

1. **Remover listeners**: use `emitter.removeListener` ou `emitter.removeAllListeners` quando o componente for descartado.  
2. **Limpar caches**: implemente TTL (time‑to‑live) ou limite de tamanho, utilizando bibliotecas como `lru-cache`.  
3. **Revisar closures**: evite capturar objetos pesados; extraia variáveis para fora da função quando possível.  
4. **Finalizar streams**: chame `stream.destroy()` ou `stream.end()` nos caminhos de erro.  
5. **Forçar coleta** (apenas em ambiente de teste): `global.gc()` após habilitar `--expose-gc` para validar se o vazamento persiste.

## Exemplo prático

```js
const EventEmitter = require('events');
class MyService extends EventEmitter {
  start() {
    // Listener criado a cada chamada
    this.on('data', this.handleData);
  }
  handleData(chunk) {
    // processamento
  }
  stop() {
    // Falha comum: não remover o listener
    // this.removeListener('data', this.handleData);
  }
}
```

Se `start` for invocado repetidamente sem chamar `stop`, cada chamada adiciona um novo listener, impedindo a coleta dos objetos associados. A correção consiste em remover o listener no método `stop` ou usar `once` quando o evento for disparado apenas uma vez.

## Verificando a solução

Após aplicar as mudanças, repita a captura de heap snapshots. O número de instâncias do objeto problemático deve permanecer estável ou diminuir após a coleta. Também é recomendável monitorar `process.memoryUsage().heapUsed` em produção para garantir que o padrão de consumo se estabilize.

Com essas etapas – captura, comparação, identificação da causa e correção pontual – é possível eliminar vazamentos de memória em aplicações Node.js de forma sistemática e confiável.
