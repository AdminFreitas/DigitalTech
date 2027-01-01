---
title: "Passkeys e WebAuthn: laboratório defensivo prático"
slug: "laboratorio-defensivo-passkeys-webauthn"
category: "Laboratório Hacker"
description: "Aprenda como passkeys funcionam, quais validações WebAuthn são essenciais e como testar autenticação e recuperação com segurança."
date: "2026-12-26"
readTime: "9 min"
image: "https://raw.githubusercontent.com/AdminFreitas/DigitalTech/main/public/images/covers/laboratorio-hacker-passkeys.svg"
imageAlt: "Ilustração de um terminal WebAuthn e um escudo digital protegido por cadeado."
imageQuery: "Laboratório defensivo de cibersegurança, WebAuthn, passkeys e autenticação protegida."
imageAuthor: "DigitalTech"
imageSource: "DigitalTech SVG"
---

## Por que testar passkeys em laboratório

Senhas podem ser reutilizadas, digitadas em páginas falsas ou expostas em vazamentos. A autenticação multifator tradicional reduz parte do risco, mas códigos por SMS, e-mail ou aplicativos ainda podem ser solicitados por um site impostor. Passkeys foram projetadas para substituir a senha por uma credencial criptográfica vinculada ao serviço legítimo.

Este laboratório verifica uma implementação própria em ambiente de teste. Não envolve atacar serviços de terceiros, coletar credenciais ou testar contas reais sem autorização.

## Como uma passkey funciona

Passkeys são credenciais FIDO baseadas em criptografia de chave pública. Durante o cadastro, o autenticador cria um par de chaves: a chave privada permanece sob controle do autenticador, enquanto a aplicação registra a chave pública associada à conta. No login, o servidor apresenta um desafio e o autenticador produz uma resposta assinada. A aplicação verifica a assinatura com a chave pública armazenada. [1][2]

O WebAuthn define a interface entre navegador, autenticador e aplicação. A especificação também define o identificador da parte confiável (*Relying Party ID*, ou RP ID), que limita em qual domínio uma credencial pode ser usada. O servidor precisa validar a origem informada pelo navegador e não deve aceitar valores inesperados. [1]

Essa vinculação é a razão técnica da resistência a phishing: uma credencial criada para o domínio legítimo não deve ser utilizável como se pertencesse a um domínio impostor. A proteção depende, porém, de uma implementação correta no servidor.

## Preparação do laboratório

Use uma aplicação de teste ou ambiente de homologação, navegador atualizado e autenticador compatível com FIDO2. Pode ser a plataforma do dispositivo ou uma chave de segurança física. Crie contas descartáveis e não reutilize credenciais de produção.

O servidor guarda a chave pública e os identificadores necessários para localizar a credencial. A chave privada não deve ser exportada para a aplicação nem registrada em logs.

## Roteiro de validação defensiva

1. **Cadastro:** inicie a criação da credencial e confirme que o servidor gera um desafio aleatório, associado à sessão e com validade limitada.
2. **Vínculo de domínio:** confira se o RP ID corresponde ao domínio de homologação. O servidor deve validar a origem recebida e rejeitar origens fora da lista permitida.
3. **Resposta criptográfica:** confirme que o servidor valida desafio, assinatura e dados da credencial usando a chave pública registrada.
4. **Verificação do usuário:** quando a política exigir maior garantia, solicite verificação do usuário e confira o sinalizador correspondente. A OWASP alerta que presença e verificação do usuário são conceitos diferentes. [2]
5. **Login repetido:** execute novos logins e confirme que cada desafio é novo e não pode ser reutilizado. Registre falhas sem gravar dados secretos.
6. **Revogação:** remova uma credencial de teste e confirme que ela deixa de autenticar. A operação precisa ser auditável.
7. **Recuperação:** simule a perda de um dispositivo usando apenas contas de teste. Verifique se a recuperação não reintroduz uma senha fraca ou um canal mais fácil de contornar que a própria passkey.

## O que dizem os padrões e as avaliações

O National Cyber Security Centre do Reino Unido comparou credenciais tradicionais e FIDO2 ao longo do ciclo de vida. Seu estudo de 2026 conclui que passkeys FIDO2 resistem tão bem ou melhor que métodos tradicionais de MFA contra ataques comuns observados, incluindo phishing e reutilização de credenciais. [3]

A especificação WebAuthn do W3C é explícita sobre a validação da origem durante cadastro e autenticação. Isso faz parte da verificação que associa a resposta criptográfica ao site correto. [1]

A OWASP ressalta que passkeys não resolvem todos os problemas de uma conta. Uma sessão já comprometida pode permitir o cadastro de outra credencial; uma recuperação insegura pode contornar a autenticação; e um dispositivo ou provedor de sincronização comprometido cria riscos adicionais. [2]

## Sincronizadas ou vinculadas ao dispositivo

Credenciais sincronizadas podem ficar disponíveis em vários dispositivos por meio do provedor de passkeys, facilitando a troca ou perda de aparelho. A FIDO Alliance observa que essa conveniência cria dependência da segurança do mecanismo de sincronização e da conta do provedor. [4]

Credenciais vinculadas ao dispositivo mantêm a chave associada a um autenticador específico e podem ser adequadas a cenários de maior garantia. Em contrapartida, exigem planejamento de credenciais alternativas e recuperação. A escolha deve refletir o risco, a experiência esperada e a capacidade de suporte da organização.

## Critérios de aprovação

Considere o laboratório aprovado somente quando o servidor validar origem, RP ID, desafio e assinatura; exigir verificação do usuário quando a política determinar; impedir reutilização de desafios; registrar eventos sem armazenar segredos; e oferecer revogação e recuperação coerentes.

Passkeys melhoram a resistência a phishing, mas não substituem controles de sessão, autorização, proteção do dispositivo e suporte seguro. A segurança real aparece no ciclo completo da conta, não apenas no botão “Entrar com passkey”.
