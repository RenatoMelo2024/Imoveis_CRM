import {
  int,
  varchar,
  text,
  timestamp,
  decimal,
  boolean,
  mysqlEnum,
  mysqlTable,
  index,
  unique,
  json,
} from "drizzle-orm/mysql-core";

/**
 * Tabela de usuários - base para autenticação e autorização
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "corretor"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de linhas de negócio (Família, Premium, Urban, etc)
 */
export const linhasNegocio = mysqlTable("linhas_negocio", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  descricao: text("descricao"),
  imagemUrl: text("imagem_url"),
  ativa: boolean("ativa").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LinhaNegocios = typeof linhasNegocio.$inferSelect;
export type InsertLinhaNegocios = typeof linhasNegocio.$inferInsert;

/**
 * Tabela de empreendimentos
 */
export const empreendimentos = mysqlTable(
  "empreendimentos",
  {
    id: int("id").autoincrement().primaryKey(),
    nome: varchar("nome", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    descricao: text("descricao"),
    descricaoCompleta: text("descricao_completa"),
    linhaNegocios: int("linha_negocio_id").notNull(),
    
    // Informações de preço
    precoInicial: decimal("preco_inicial", { precision: 15, scale: 2 }),
    precoFinal: decimal("preco_final", { precision: 15, scale: 2 }),
    parcelaInicial: decimal("parcela_inicial", { precision: 10, scale: 2 }),
    
    // Localização
    endereco: varchar("endereco", { length: 255 }).notNull(),
    bairro: varchar("bairro", { length: 255 }).notNull(),
    cidade: varchar("cidade", { length: 255 }).notNull(),
    estado: varchar("estado", { length: 2 }).notNull(),
    cep: varchar("cep", { length: 10 }),
    latitude: decimal("latitude", { precision: 10, scale: 8 }),
    longitude: decimal("longitude", { precision: 11, scale: 8 }),
    
    // Status e informações
    status: mysqlEnum("status", ["lançamento", "obras", "entregue"]).notNull(),
    dataLancamento: timestamp("data_lancamento"),
    dataEntrega: timestamp("data_entrega"),
    
    // Imagens
    imagemPrincipalUrl: text("imagem_principal_url"),
    galeriaImagens: json("galeria_imagens").$type<Array<{ url: string; titulo?: string }>>(),
    
    // SEO
    metaTitulo: varchar("meta_titulo", { length: 160 }),
    metaDescricao: varchar("meta_descricao", { length: 160 }),
    metaKeywords: varchar("meta_keywords", { length: 255 }),
    
    // Detalhes
    totalUnidades: int("total_unidades"),
    unidadesDisponiveis: int("unidades_disponiveis"),
    areaPrivativa: decimal("area_privativa", { precision: 10, scale: 2 }),
    areaComum: decimal("area_comum", { precision: 10, scale: 2 }),
    
    // Controle
    ativo: boolean("ativo").default(true).notNull(),
    destaque: boolean("destaque").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    slugIdx: index("idx_slug").on(table.slug),
    statusIdx: index("idx_status").on(table.status),
    ativoIdx: index("idx_ativo").on(table.ativo),
  })
);

export type Empreendimento = typeof empreendimentos.$inferSelect;
export type InsertEmpreendimento = typeof empreendimentos.$inferInsert;

/**
 * Tabela de leads - captação de interesse
 */
export const leads = mysqlTable(
  "leads",
  {
    id: int("id").autoincrement().primaryKey(),
    
    // Informações pessoais
    nome: varchar("nome", { length: 255 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    telefone: varchar("telefone", { length: 20 }).notNull(),
    
    // Relacionamento
    empreendimentoId: int("empreendimento_id"),
    linhaNegocios: int("linha_negocio_id"),
    
    // Origem e rastreamento
    origem: mysqlEnum("origem", [
      "homepage",
      "empreendimento",
      "landing_page",
      "whatsapp",
      "blog",
      "anuncio",
      "referencia",
      "outro",
    ]).notNull(),
    campanha: varchar("campanha", { length: 255 }),
    canal: varchar("canal", { length: 255 }),
    
    // UTM Parameters
    utmSource: varchar("utm_source", { length: 255 }),
    utmMedium: varchar("utm_medium", { length: 255 }),
    utmCampaign: varchar("utm_campaign", { length: 255 }),
    utmContent: varchar("utm_content", { length: 255 }),
    utmTerm: varchar("utm_term", { length: 255 }),
    
    // Rastreamento técnico
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    referrer: text("referrer"),
    
    // Consentimento LGPD
    consentimentoMarketing: boolean("consentimento_marketing").default(false),
    consentimentoData: timestamp("consentimento_data"),
    
    // Status de atendimento
    status: mysqlEnum("status", [
      "novo",
      "em_contato",
      "visita_agendada",
      "proposta",
      "fechado",
      "perdido",
    ])
      .default("novo")
      .notNull(),
    
    // Atribuição
    corretorId: int("corretor_id"),
    
    // Integração Dommus
    dommusId: varchar("dommus_id", { length: 255 }),
    dommusStatus: varchar("dommus_status", { length: 50 }),
    
    // Controle
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    emailIdx: index("idx_email").on(table.email),
    telefoneIdx: index("idx_telefone").on(table.telefone),
    statusIdx: index("idx_status").on(table.status),
    empreendimentoIdx: index("idx_empreendimento").on(table.empreendimentoId),
    corretorIdx: index("idx_corretor").on(table.corretorId),
    dommusIdIdx: index("idx_dommus_id").on(table.dommusId),
  })
);

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Tabela de auditoria de sincronização com Dommus
 */
export const dommusAuditoria = mysqlTable(
  "dommus_auditoria",
  {
    id: int("id").autoincrement().primaryKey(),
    leadId: int("lead_id").notNull(),
    
    // Status da sincronização
    status: mysqlEnum("status", [
      "pendente",
      "enviado",
      "erro",
      "falha_permanente",
    ]).notNull(),
    
    // Detalhes
    mensagemErro: text("mensagem_erro"),
    resposta: json("resposta").$type<Record<string, unknown>>(),
    tentativas: int("tentativas").default(0).notNull(),
    proximaTentativa: timestamp("proxima_tentativa"),
    
    // Controle
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    leadIdIdx: index("idx_lead_id").on(table.leadId),
    statusIdx: index("idx_status").on(table.status),
  })
);

export type DommusAuditoria = typeof dommusAuditoria.$inferSelect;
export type InsertDommusAuditoria = typeof dommusAuditoria.$inferInsert;

/**
 * Tabela de rastreamento de eventos (tracking)
 */
export const eventos = mysqlTable(
  "eventos",
  {
    id: int("id").autoincrement().primaryKey(),
    leadId: int("lead_id"),
    
    // Tipo de evento
    tipo: mysqlEnum("tipo", [
      "visualizacao",
      "clique",
      "formulario_enviado",
      "whatsapp_clicado",
      "telefone_clicado",
      "empreendimento_visualizado",
      "galeria_aberta",
    ]).notNull(),
    
    // Contexto
    pagina: varchar("pagina", { length: 255 }),
    elemento: varchar("elemento", { length: 255 }),
    empreendimentoId: int("empreendimento_id"),
    
    // Rastreamento
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    referrer: text("referrer"),
    
    // Controle
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    leadIdIdx: index("idx_lead_id").on(table.leadId),
    tipoIdx: index("idx_tipo").on(table.tipo),
    empreendimentoIdx: index("idx_empreendimento").on(table.empreendimentoId),
  })
);

export type Evento = typeof eventos.$inferSelect;
export type InsertEvento = typeof eventos.$inferInsert;

/**
 * Tabela de logs de consentimento LGPD
 */
export const consentimentoLogs = mysqlTable(
  "consentimento_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    leadId: int("lead_id"),
    
    // Tipo de consentimento
    tipo: mysqlEnum("tipo", [
      "cookies",
      "marketing",
      "dados_pessoais",
      "dommus_sync",
    ]).notNull(),
    
    // Status
    consentido: boolean("consentido").notNull(),
    
    // Detalhes
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    
    // Controle
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    leadIdIdx: index("idx_lead_id").on(table.leadId),
    tipoIdx: index("idx_tipo").on(table.tipo),
  })
);

export type ConsentimentoLog = typeof consentimentoLogs.$inferSelect;
export type InsertConsentimentoLog = typeof consentimentoLogs.$inferInsert;

/**
 * Tabela de interações com leads (notas, histórico)
 */
export const interacoesLead = mysqlTable(
  "interacoes_lead",
  {
    id: int("id").autoincrement().primaryKey(),
    leadId: int("lead_id").notNull(),
    corretorId: int("corretor_id"),
    
    // Tipo de interação
    tipo: mysqlEnum("tipo", [
      "nota_interna",
      "chamada",
      "email",
      "whatsapp",
      "visita",
      "proposta",
    ]).notNull(),
    
    // Conteúdo
    descricao: text("descricao"),
    resultado: varchar("resultado", { length: 255 }),
    
    // Controle
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    leadIdIdx: index("idx_lead_id").on(table.leadId),
    corretorIdx: index("idx_corretor").on(table.corretorId),
  })
);

export type InteracaoLead = typeof interacoesLead.$inferSelect;
export type InsertInteracaoLead = typeof interacoesLead.$inferInsert;

/**
 * Tabela de configurações da aplicação
 */
export const configuracoes = mysqlTable("configuracoes", {
  id: int("id").autoincrement().primaryKey(),
  chave: varchar("chave", { length: 255 }).notNull().unique(),
  valor: text("valor"),
  tipo: mysqlEnum("tipo", ["string", "number", "boolean", "json"]).default("string"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Configuracao = typeof configuracoes.$inferSelect;
export type InsertConfiguracao = typeof configuracoes.$inferInsert;
