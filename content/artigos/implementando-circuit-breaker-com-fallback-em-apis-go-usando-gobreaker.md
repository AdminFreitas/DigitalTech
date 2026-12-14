---
title: "Implementando circuit breaker com fallback em APIs Go usando gobreaker"
slug: "implementando-circuit-breaker-com-fallback-em-apis-go-usando-gobreaker"
category: "Programacao"
description: "Guia prático para aplicar circuit breaker, fallback e observabilidade em serviços Go, prevenindo sobrecarga por falhas em APIs externas."
date: "2026-12-14 00:57:51.190768+00:00"
readTime: "2"
image: "https://images.unsplash.com/photo-1576446470246-499c738d1c8e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8M3x8SW1wbGVtZW50YW5kbyUyMGNpcmN1aXQlMjBicmVha2VyJTIwZmFsbGJhY2slMjBBUElzfGVufDB8MHx8fDE3OTcyMDk4Njh8MA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Implementando circuit breaker com fallback em APIs Go usando gobreaker"
imageAuthor: "Mark Kats"
---

### Por que usar circuit breaker?

Quando uma API depende de serviços externos (bancos de dados, serviços de terceiros ou micro‑serviços internos), falhas temporárias podem causar latência crescente e esgotar recursos. O padrão *circuit breaker* interrompe chamadas para o recurso problemático, devolvendo rapidamente um fallback e evitando sobrecarga adicional.

### Configurando o gobreaker

```go
import (
    "github.com/sony/gobreaker"
    "log"
    "time"
)

cbSettings := gobreaker.Settings{
    Name:        "APIExternal",
    MaxRequests: 5, // chamadas permitidas no estado half‑open
    Interval:    60 * time.Second, // janela para contagem de falhas
    Timeout:     30 * time.Second, // tempo que o breaker fica aberto antes de testar novamente
    ReadyToTrip: func(counts gobreaker.Counts) bool {
        // abre o breaker após 3 falhas consecutivas
        return counts.ConsecutiveFailures > 3
    },
    OnStateChange: func(name string, from gobreaker.State, to gobreaker.State) {
        // log estruturado da mudança de estado
        log.Printf("circuit breaker %s mudou de %s para %s", name, from.String(), to.String())
    },
}

breaker := gobreaker.NewCircuitBreaker(cbSettings)
```

A configuração acima define limites claros para a transição entre os três estados do padrão. O callback `OnStateChange` permite integrar logs estruturados, facilitando a correlação de eventos.

### Implementando a lógica de fallback

```go
func chamarServicoExterno() (string, error) {
    // simula chamada que pode falhar
    // ...
    return "resultado", nil
}

func fallback() (string, error) {
    // resposta estática ou leitura de cache local
    return "valor padrão", nil
}

func handler(w http.ResponseWriter, r *http.Request) {
    result, err := breaker.Execute(func() (interface{}, error) {
        return chamarServicoExterno()
    })
    if err != nil {
        // breaker aberto ou falha na chamada: usa fallback
        result, _ = fallback()
    }
    fmt.Fprintln(w, result)
}
```

`breaker.Execute` encapsula a chamada ao recurso externo. Caso o circuito esteja aberto ou a execução retorne erro, a função fallback fornece uma resposta controlada, mantendo a disponibilidade da API.

### Observabilidade: métricas, logs e tracing

#### Métricas com Prometheus

```go
import (
    "github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promhttp"
)

var (
    cbState = prometheus.NewGaugeVec(
        prometheus.GaugeOpts{
            Name: "circuit_breaker_state",
            Help: "Estado atual do circuit breaker (0=closed, 1=open, 2=half_open)",
        },
        []string{"name"},
    )
)

func init() {
    prometheus.MustRegister(cbState)
    // atualiza a métrica sempre que o estado mudar
    cbSettings.OnStateChange = func(name string, from gobreaker.State, to gobreaker.State) {
        cbState.WithLabelValues(name).Set(float64(to))
        log.Printf("circuit breaker %s mudou de %s para %s", name, from.String(), to.String())
    }
}
```
