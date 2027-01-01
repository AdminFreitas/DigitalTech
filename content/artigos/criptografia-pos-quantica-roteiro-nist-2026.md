---
title: "Criptografia pós-quântica: roteiro NIST até 2035"
slug: "criptografia-pos-quantica-roteiro-nist-2026"
category: "Fronteiras da Tecnologia"
description: "Veja o que o NIST definiu em 2026 para a migração pós-quântica, quais padrões entram em cena e por que o inventário criptográfico é urgente."
date: "2026-12-26"
readTime: "10 min"
image: "https://raw.githubusercontent.com/AdminFreitas/DigitalTech/main/public/images/covers/fronteiras-tecnologia-pos-quantica.svg"
imageAlt: "Ilustração de chip quântico com conexões digitais e símbolos de criptografia pós-quântica."
imageQuery: "Chip quântico, criptografia e transição tecnológica pós-quântica."
imageAuthor: "DigitalTech"
imageSource: "DigitalTech SVG"
---

## A transição começou antes do computador quântico

A computação quântica ainda não significa que a criptografia usada na internet será quebrada amanhã. O problema é de planejamento: sistemas, certificados, dispositivos e contratos de tecnologia têm ciclos de vida longos. Se uma organização esperar por uma demonstração prática de quebra para começar a migração, poderá descobrir que não consegue substituir tudo a tempo.

O risco conhecido como *harvest now, decrypt later* resume parte da preocupação. Um adversário pode guardar hoje dados criptografados que continuem sensíveis por muitos anos, na expectativa de que avanços futuros permitam decifrá-los. O NIST destaca essa ameaça como razão para priorizar a transição de sistemas que protegem informações de longa duração. [1]

## O que o NIST padronizou

Em agosto de 2024, o NIST publicou três padrões principais de criptografia pós-quântica. O FIPS 203 define ML-KEM, um mecanismo de encapsulamento de chaves; o FIPS 204 define ML-DSA, um padrão de assinaturas digitais; e o FIPS 205 define SLH-DSA, uma alternativa de assinatura digital baseada em hash. [2]

Esses algoritmos não são uma simples atualização de senha ou certificado. Eles mudam os mecanismos matemáticos usados para estabelecer chaves e verificar assinaturas. Produtos, protocolos e serviços precisam implementar os padrões, testar interoperabilidade e considerar impactos em desempenho, memória, tamanho de mensagens e compatibilidade.

## O roteiro de outubro de 2026

Em 27 de outubro de 2026, o NIST publicou a versão final do relatório IR 8547, que descreve a transição dos algoritmos vulneráveis para padrões resistentes à computação quântica. O documento identifica padrões existentes, algoritmos de destino e um roteiro para orientar órgãos públicos, indústria e organizações que dependem dessas tecnologias. [1]

O NIST estabelece 2035 como horizonte geral para retirar algoritmos vulneráveis de seus padrões, com sistemas de maior risco migrando antes. O relatório também aponta a necessidade de priorizar mecanismos de estabelecimento de chaves em protocolos interativos, como TLS e IKE, especialmente quando dados capturados hoje precisem permanecer confidenciais por longos períodos. [1]

A União Europeia também avançou na coordenação. O roteiro europeu publicado em junho de 2025 recomenda que os Estados-membros iniciem a transição até o fim de 2026 e que casos de alto risco estejam migrados, no máximo, até o fim de 2030. [3] Esses prazos são marcos de preparação institucional, não previsões de quando um computador quântico capaz de quebrar a criptografia estará disponível.

## O desafio é descobrir onde a criptografia está

Uma migração não começa trocando um algoritmo em um servidor isolado. A criptografia costuma estar distribuída por aplicações, bibliotecas, appliances, certificados, VPNs, dispositivos embarcados, integrações de fornecedores, backups e sistemas antigos que raramente aparecem em um inventário central.

O primeiro trabalho é criar um inventário criptográfico. Para cada sistema, a organização precisa saber quais algoritmos usa, onde estão as chaves, qual é a finalidade da proteção, quem é o fornecedor, qual é o prazo de suporte e quanto tempo os dados precisam permanecer confidenciais.

Uma pesquisa publicada em 2026 na revista *Cybersecurity* apresenta um modelo de planejamento para ambientes de nuvem e destaca a relação entre escolha de padrões, risco de dados e calendário de migração. [4] Uma revisão publicada em *Computer Science Review* em agosto de 2026 analisa desafios de implantação, incluindo eficiência, memória, plataformas de hardware e adoção em protocolos reais. [5]

## Por que agilidade criptográfica importa

A *crypto-agility* é a capacidade de substituir algoritmos e parâmetros sem reconstruir toda a aplicação. Ela depende de arquitetura modular, inventário atualizado, gestão de chaves, contratos com fornecedores e testes contínuos.

Sem essa capacidade, cada atualização pode virar um projeto de substituição de sistema. Com ela, a organização consegue planejar mudanças por criticidade, testar em homologação e reduzir o risco de uma transição apressada.

Uma abordagem híbrida pode combinar mecanismos clássicos e pós-quânticos durante uma fase de transição. O NIST discute essa possibilidade como forma de adicionar cautela, mas ela também aumenta a complexidade e o consumo de recursos. A decisão precisa ser testada em cada protocolo e ambiente, não aplicada como receita universal. [1]

## Um plano prático para começar

1. **Mapeie a criptografia existente.** Identifique algoritmos, certificados, chaves, bibliotecas, protocolos, dispositivos e fornecedores.
2. **Classifique os dados.** Priorize informações cuja confidencialidade precisa durar muitos anos e sistemas de alto impacto.
3. **Consulte os padrões aplicáveis.** Diferencie estabelecimento de chaves, assinatura digital e requisitos específicos de cada aplicação.
4. **Converse com fornecedores.** Solicite cronogramas de suporte, versões compatíveis e evidências de testes.
5. **Teste em homologação.** Meça interoperabilidade, latência, consumo de memória, tamanho de certificados e comportamento de clientes antigos.
6. **Planeje a substituição.** Organize ondas de migração, responsáveis, critérios de retorno e monitoramento.
7. **Revise continuamente.** O inventário e o plano precisam acompanhar mudanças de sistemas e padrões.

## O impacto para empresas e usuários

A migração será pouco visível para a maioria dos usuários, mas terá efeitos profundos na infraestrutura que protege navegação, comunicação, identidade digital e armazenamento. Fornecedores de software precisarão atualizar bibliotecas e produtos; equipes de infraestrutura terão de revisar certificados e protocolos; áreas de risco precisarão priorizar dados de longa duração.

O ponto central do roteiro de 2026 não é anunciar que a criptografia atual deixou de funcionar. É reconhecer que a troca de uma infraestrutura criptográfica mundial leva anos e precisa começar enquanto ainda há tempo para inventariar, testar e corrigir incompatibilidades.

A fronteira pós-quântica é menos uma corrida por um computador futurista e mais um trabalho de engenharia, governança e modernização que já entrou no calendário.
