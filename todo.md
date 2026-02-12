# Imobiliário Premium CRM & BI - TODO

## Fase 1: Arquitetura e Estrutura de Dados

- [x] Definir esquema de banco de dados completo (Drizzle ORM)
- [x] Criar modelos: Empreendimentos, Leads, Usuários, Integrações, Tracking
- [x] Configurar PostgreSQL com migrations
- [x] Documentar API REST e contratos tRPC

## Fase 2: CMS de Empreendimentos

- [x] Criar tabela de empreendimentos com campos: nome, descrição, preço, localização, status, imagens
- [ ] Implementar upload de imagens para S3
- [ ] Desenvolver painel administrativo para CRUD de empreendimentos
- [x] Adicionar campos SEO customizados por empreendimento
- [x] Criar página de detalhe de empreendimento com galeria de imagens
- [ ] Implementar filtros e busca de empreendimentos
- [x] Adicionar sistema de linhas de negócio (Família, Premium, Urban)

## Fase 3: Sistema de Captação de Leads

- [x] Criar tabela de leads com campos: nome, email, telefone, empreendimento, origem, campanha, canal, IP, consentimento
- [x] Implementar formulário na homepage
- [x] Implementar formulário em página de empreendimento
- [ ] Implementar formulário em landing pages
- [ ] Integrar WhatsApp como canal de captura
- [x] Validação e sanitização de dados de entrada
- [ ] Sistema de deduplicação de leads
- [x] Logs de criação e modificação de leads

## Fase 4: Integração com API Dommus

- [ ] Documentar especificações da API Dommus
- [ ] Implementar cliente HTTP para Dommus
- [ ] Criar fila de sincronização de leads
- [ ] Implementar mecanismo de retry automático (exponential backoff)
- [ ] Criar tabela de auditoria de envios
- [ ] Implementar logs detalhados de erros
- [ ] Adicionar status de sincronização (pendente, enviado, erro, falha permanente)
- [ ] Criar dashboard de status de sincronização

## Fase 5: Painel Comercial (Gestão de Leads)

- [ ] Criar dashboard de leads por empreendimento
- [ ] Implementar filtros por corretor
- [ ] Adicionar status de atendimento (novo, em contato, visita agendada, proposta, fechado, perdido)
- [ ] Implementar SLA de atendimento com alertas
- [ ] Criar relatório de taxa de conversão
- [ ] Adicionar timeline de interações por lead
- [ ] Implementar atribuição de leads a corretores
- [ ] Criar sistema de notas/comentários internos

## Fase 6: Dashboard de BI e Power BI

- [ ] Criar tabelas de fato para análise (leads, conversões, receita)
- [ ] Implementar dashboard de origem de leads
- [ ] Adicionar análise de campanhas mais eficientes
- [ ] Criar cálculo de custo por lead
- [ ] Implementar análise de conversão por empreendimento
- [ ] Adicionar análise de horários que mais convertem
- [ ] Criar funil de vendas visual
- [ ] Exportar dados em formato compatível com Power BI (CSV, JSON)
- [ ] Documentar conexão com Power BI

## Fase 7: Tracking e UTM Parameters

- [ ] Implementar captura de UTM source, medium, campaign
- [ ] Integrar rastreamento de Facebook Ads
- [ ] Integrar rastreamento de Google Ads
- [ ] Rastrear tráfego orgânico
- [ ] Implementar tracking de WhatsApp
- [ ] Criar eventos personalizados (visualização, clique, conversão)
- [ ] Armazenar dados de tracking no banco
- [ ] Criar relatório de performance por canal

## Fase 8: SEO Técnico

- [ ] Implementar meta tags dinâmicas por página
- [ ] Adicionar Schema.org para imóveis (Property schema)
- [ ] Gerar sitemap automático (sitemap.xml)
- [ ] Criar URLs amigáveis e SEO-friendly
- [ ] Implementar Open Graph tags
- [ ] Adicionar robots.txt
- [ ] Otimizar Core Web Vitals (LCP, FID, CLS)
- [ ] Implementar lazy loading de imagens
- [ ] Adicionar canonical tags
- [ ] Criar breadcrumb schema

## Fase 7: Frontend - Design Premium e Mobile-First

- [x] Definir paleta de cores e tipografia premium
- [x] Criar componentes base (Button, Card, Input, Modal, etc.)
- [x] Implementar layout responsivo mobile-first
- [x] Desenvolver homepage com hero section dinâmica
- [x] Criar página de listagem de empreendimentos
- [x] Implementar página de detalhe de empreendimento
- [ ] Desenvolver página de blog
- [ ] Criar página de contato
- [ ] Implementar página sobre a empresa
- [ ] Adicionar animações e transições elegantes
- [ ] Testar em múltiplos dispositivos

## Fase 10: LGPD Compliance

- [ ] Criar banner de consentimento de cookies
- [ ] Implementar política de privacidade acessível
- [ ] Criar tabela de logs de consentimento
- [ ] Implementar mascaramento de dados sensíveis (email, telefone)
- [ ] Adicionar opção de exclusão de dados (direito ao esquecimento)
- [ ] Documentar base legal para coleta de dados
- [ ] Implementar consentimento explícito antes de enviar para Dommus
- [ ] Criar relatório de conformidade LGPD

## Fase 11: Autenticação e Autorização

- [ ] Configurar OAuth Manus para usuários
- [ ] Implementar roles (admin, corretor, user)
- [ ] Criar sistema de permissões por role
- [ ] Implementar proteção de rotas administrativas
- [ ] Adicionar autenticação em APIs
- [ ] Criar sistema de tokens JWT

## Fase 12: Testes e Qualidade

- [ ] Escrever testes unitários (Vitest)
- [ ] Implementar testes de integração
- [ ] Testar formulários de leads
- [ ] Testar integração Dommus
- [ ] Testar responsividade mobile
- [ ] Testar performance e Core Web Vitals
- [ ] Testar acessibilidade (WCAG)
- [ ] Testar LGPD compliance

## Fase 13: Documentação e Entrega

- [ ] Documentar arquitetura do projeto
- [ ] Criar guia de uso do CMS
- [ ] Documentar API REST
- [ ] Criar manual de integração Dommus
- [ ] Documentar processo de deploy
- [ ] Criar guia de manutenção
- [ ] Preparar dados de exemplo
- [ ] Criar vídeo tutorial de uso

