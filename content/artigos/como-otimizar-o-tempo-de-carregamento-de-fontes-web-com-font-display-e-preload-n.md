---
title: "Como usar font-display e preload para acelerar fontes no Next.js"
slug: "como-otimizar-o-tempo-de-carregamento-de-fontes-web-com-font-display-e-preload-n"
category: "Desenvolvimento Web"
description: "Aprenda passo a passo como aplicar a propriedade font-display e o preload de fontes no Next.js, reduzindo FOIT, melhorando CLS e LCP e otimizando o Core Web Vitals."
date: "2026-12-03 19:19:52.477289+00:00"
readTime: "4"
image: "https://images.unsplash.com/photo-1738152878203-ee54be4e34e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8NXx8b3RpbWl6YXIlMjB0ZW1wbyUyMGNhcnJlZ2FtZW50byUyMGZvbnRlcyUyMHdlYnxlbnwwfDB8fHwxNzk2MzI1NTg5fDA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "Como usar font-display e preload para acelerar fontes no Next.js"
imageAuthor: "Nik"
---

# Como otimizar o tempo de carregamento de fontes web com font-display e preload no Next.js

## Por que a velocidade das fontes importa?

A renderização de texto é um dos primeiros elementos que o usuário vê ao abrir uma página. Quando a fonte demora a carregar, o navegador pode exibir o texto em uma fonte padrão (fallback) ou, em casos mais críticos, bloquear a exibição até que o arquivo esteja disponível. Isso afeta diretamente a **percepção de desempenho** e os métricos do **Core Web Vitals** (como CLS e LCP).

## Conceitos fundamentais

### font-display

A propriedade `font-display` controla o comportamento da fonte enquanto ela é baixada pelo navegador. Os valores mais utilizados são:

- `auto`: comportamento padrão do navegador.
- `block`: bloqueia a renderização do texto por até 3 segundos antes de usar a fonte de fallback.
- `swap`: exibe imediatamente a fonte de fallback e faz a troca para a fonte personalizada assim que o download é concluído.
- `fallback`: aplica um período muito curto de bloqueio (cerca de 100 ms) antes de exibir a fonte de fallback.
- `optional`: tenta carregar a fonte personalizada, mas pode descartá-la caso a conexão esteja muito lenta.

### preload

O elemento `<link rel="preload" as="font" href="..." crossorigin>` informa ao navegador que a fonte será necessária logo no início da renderização, permitindo que ela seja baixada com alta prioridade. Quando utilizado corretamente, elimina o *flash* de texto invisível (FOIT) e reduz o tempo necessário para exibir a página com a tipografia correta.

## Passo a passo no Next.js

### 1. Defina a fonte com `font-display`

Crie ou ajuste o arquivo CSS/SCSS que contém a regra `@font-face`:

```css
@font-face {
  font-family: "Inter";
  src: url("/fonts/Inter.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap; /* <‑‑ aqui */
}
```

### 2. Configure o preload da fonte no `Document`

No Next.js (Pages Router), o local adequado para inserir tags `<link>` globais é o arquivo `pages/_document.js` (ou `.tsx`).

```javascript
import Document, { Html, Head, Main, NextScript } from "next/document";

class MyDocument extends Document {
  render() {
    return (
      <Html>
        <Head>
          {/* Preload da fonte Inter */}
          <link
            rel="preload"
            href="/fonts/Inter.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
```

> **Dica:** Mantenha a propriedade `crossOrigin="anonymous"` mesmo para fontes hospedadas no mesmo domínio, pois o carregamento de fontes via `@font-face` exige requisições no modo CORS.

### 3. Importe o CSS globalmente

No arquivo `pages/_app.js` (ou `.tsx`), importe o arquivo CSS que contém a definição da fonte:

```javascript
import "../styles/globals.css"; // caminho para o CSS da fonte

function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />;
}

export default MyApp;
```

### 4. Verifique o resultado

Abra o Chrome DevTools (na aba Network → Font) para confirmar que a fonte foi carregada via **preload** (status 200) e que o `font-display: swap` está ativo (verificável no painel *Computed* do CSS).

## Comparação de abordagens

| Estratégia | FOIT (Flash of Invisible Text) | FOUT (Flash of Unstyled Text) | Complexidade |
|------------|--------------------------------|------------------------------|--------------|
| Apenas `font-display: swap` | Reduzido a 0 ms (o fallback aparece imediatamente) | Presente (transição do fallback para a fonte) | Baixa |
| Apenas `preload` | Eliminado (a fonte é carregada antecipadamente) | Pode ocorrer se o `font-display` estiver configurado como `block` | Média |
| `preload` + `font-display: swap` | **Zero** (fallback imediato com a fonte pronta em seguida) | Minimizado | **Baixa** (requer pouca configuração) |

## Boas práticas adicionais

- **Limite o número de fontes**: Cada variante adiciona uma nova requisição HTTP. Sempre que possível, utilize fontes variáveis (*variable fonts*).
- **Adote formatos modernos**: O formato `woff2` oferece a melhor taxa de compressão e é amplamente suportado pelos navegadores atuais.
- **Configure o cache de longo prazo**: Defina o cabeçalho HTTP `Cache-Control: public, max-age=31536000, immutable` no servidor para evitar redownloads desnecessários.
- **Simule conexões lentas**: Utilize a aba Network das ferramentas de desenvolvedor para testar a exibição do fallback em conexões 3G ou 2G.

[IMAGEM]
 tipo: diagrama
 assunto: fluxo de carregamento de fontes com preload e font-display swap
 motivo: visualiza como o preload entrega a fonte antes do fallback e o swap realiza a troca sem bloqueio
[/IMAGEM]

## Conclusão

Combinar `font-display: swap` com `<link rel="preload">` no Next.js é uma das formas mais eficientes de otimizar o carregamento de fontes web. Essa abordagem previne o bloqueio da renderização de texto, assegura a rápida disponibilidade da tipografia ideal e ajuda a manter a aplicação alinhada às métricas de desempenho do Google PageSpeed.
