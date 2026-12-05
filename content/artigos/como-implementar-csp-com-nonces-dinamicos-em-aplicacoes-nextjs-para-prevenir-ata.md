---
title: "CSP com nonces dinâmicos em Next.js: guia contra XSS"
slug: "como-implementar-csp-com-nonces-dinamicos-em-aplicacoes-nextjs-para-prevenir-ata"
category: "Desenvolvimento Web"
description: "Como gerar nonce por requisição no middleware do Next.js, propagar por contexto e aplicá-lo a scripts inline sem quebrar o hydration."
date: "2026-12-05 18:03:06.691758+00:00"
readTime: "4"
image: "https://images.unsplash.com/photo-1695891835864-6edc396fc472?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDA2NDQwfDB8MXxzZWFyY2h8MTB8fGltcGxlbWVudGFyJTIwQ1NQJTIwbm9uY2VzJTIwZGluJUMzJUEybWljb3MlMjBhcGxpY2ElQzMlQTclQzMlQjVlc3xlbnwwfDB8fHwxNzk2NDkzNzgzfDA&ixlib=rb-4.1.0&q=80&w=400"
imageAlt: "CSP com nonces dinâmicos em Next.js: guia contra XSS"
imageAuthor: "Markus Winkler"
---

# O Nonce Resolve o Problema Central do CSP Baseado em Lista de Origens

O nonce resolve o problema central do CSP baseado em lista de origens: em vez de confiar em domínios, o navegador confia em um valor imprevisível gerado a cada resposta HTTP e injetado nos tags de script legítimos. Um atacante que consiga injetar markup não conhece esse valor, então o script dele não executa. Em Next.js isso funciona, mas exige que o nonce seja criado antes do render, propagado por contexto e removido da resposta no fim do ciclo.

## Por que a lista de origens não basta

Diretivas como `script-src 'self' https://cdn.exemplo.com` carregam scripts de origens confiáveis, e é aí que mora a fragilidade. Se qualquer origem dessa lista hospedar conteúdo de terceiros, ou se um endpoint refletir entrada do usuário com um Content-Type que o navegador aceite como script, a política inteira se torna decorativa. O nonce muda a pergunta: não importa de onde o script veio, importa se ele carrega o token daquela resposta.

Vale separar duas coisas que costumam ser confundidas. Nonce é um valor aleatório por resposta, aplicado a tags inline e a tags de script com src. Hash é o resumo criptográfico do conteúdo exato de um script inline, útil quando o conteúdo é fixo e conhecido no build. Os dois podem coexistir, mas o nonce é o que faz sentido para HTML renderizado dinamicamente.

## O ponto de partida: nonce por requisição no middleware

O nonce precisa nascer no ponto mais externo possível do ciclo, porque o header de resposta é enviado antes do React começar a renderizar. Em App Router, esse ponto é o `middleware.ts` na raiz do projeto. A geração usa `crypto.getRandomValues` com 16 bytes em base64, tamanho suficiente para tornar a adivinhação inviável na prática.

```ts
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16)))
    .toString('base64');

  const isDev = process.env.NODE_ENV === 'development';

  // 'strict-dynamic' faz o navegador propagar a confiança para scripts
  // carregados por scripts já confiáveis, dispensando listas de origens.
  const directives = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ];

  if (isDev) {
    // O runtime de desenvolvimento injeta scripts inline sem nonce.
    directives.push("'unsafe-eval'");
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set(
    'Content-Security-Policy',
    directives.join('; ') + ';'
  );

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
```

O `matcher` exclui arquivos estáticos e prefetch de rotas, que não produzem HTML e não precisam pagar o custo de gerar nonce. Note que a política vai no header da requisição encaminhada, não na resposta: é esse header que o layout lê adiante.

## Propagação até o script: headers e contexto

Com o nonce disponível no header da requisição, o layout raiz o lê com `headers()` do `next/headers` e o distribui por React context. O `ContextProvider` existe para que componentes clientes aninhados consigam criar tags de script com o mesmo valor, sem precisar recebê-lo por props em cada nível.

```tsx
// app/layout.tsx
import { headers } from 'next/headers';
import { NonceContext } from './nonce-context';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  return (
    <html lang="pt-BR">
      <body>
        <NonceContext.Provider value={nonce}>{children}</NonceContext.Provider>
      </body>
    </html>
  );
}
```

```tsx
// app/nonce-context.ts
'use client';

import { createContext, useContext } from 'react';

export const NonceContext = createContext<string | undefined>(undefined);

export function useNonce() {
  return useContext(NonceContext);
}
```

## O que o Next.js já cobre e o que fica por sua conta

O framework propaga automaticamente o nonce para os scripts que ele mesmo emite, incluindo os tags de bootstrap e os chunks de hidratação, desde que o valor esteja no header da requisição. Isso evita o erro mais comum: uma política correta que quebra a aplicação porque o React tenta hidratar markup cujos scripts foram bloqueados.

O trabalho manual começa nos scripts inline do seu código. Qualquer `next/script` com conteúdo inline, tag `script` cravada em um componente servidor ou snippet de analytics precisa receber o nonce explicitamente, e é exatamente aqui que a estratégia revela sua fragilidade.

```tsx
'use client';

import Script from 'next/script';
import { useNonce } from './nonce-context';

export function Medidor() {
  const nonce = useNonce();

  return (
    <Script nonce={nonce} id="medidor-local" strategy="afterInteractive">
      {`window.__medidor = { pronto: true };`}
    </Script>
  );
}
```
