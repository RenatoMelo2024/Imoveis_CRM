import { eq, desc, and, like, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  empreendimentos,
  InsertEmpreendimento,
  leads,
  InsertLead,
  linhasNegocio,
  dommusAuditoria,
  InsertDommusAuditoria,
  eventos,
  InsertEvento,
  consentimentoLogs,
  InsertConsentimentoLog,
  interacoesLead,
  InsertInteracaoLead,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// USUÁRIOS
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// EMPREENDIMENTOS
// ============================================================================

export async function criarEmpreendimento(data: InsertEmpreendimento) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(empreendimentos).values(data);
  return result;
}

export async function obterEmpreendimentos(filtros?: {
  ativo?: boolean;
  destaque?: boolean;
  status?: string;
  linhaNegocios?: number;
  limite?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions = [];

  if (filtros?.ativo !== undefined) {
    conditions.push(eq(empreendimentos.ativo, filtros.ativo));
  }

  if (filtros?.destaque !== undefined) {
    conditions.push(eq(empreendimentos.destaque, filtros.destaque));
  }

  if (filtros?.status) {
    conditions.push(eq(empreendimentos.status, filtros.status as any));
  }

  if (filtros?.linhaNegocios) {
    conditions.push(eq(empreendimentos.linhaNegocios, filtros.linhaNegocios));
  }

  let query = db.select().from(empreendimentos);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  query = query.orderBy(desc(empreendimentos.createdAt)) as any;

  if (filtros?.limite) {
    query = query.limit(filtros.limite) as any;
  }

  if (filtros?.offset) {
    query = query.offset(filtros.offset) as any;
  }

  return query;
}

export async function obterEmpreendimentoPorSlug(slug: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(empreendimentos)
    .where(eq(empreendimentos.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function atualizarEmpreendimento(
  id: number,
  data: Partial<InsertEmpreendimento>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(empreendimentos)
    .set(data)
    .where(eq(empreendimentos.id, id));
}

// ============================================================================
// LEADS
// ============================================================================

export async function criarLead(data: InsertLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(leads).values(data);
  return result;
}

export async function obterLeads(filtros?: {
  empreendimentoId?: number;
  corretorId?: number;
  status?: string;
  origem?: string;
  limite?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions = [];

  if (filtros?.empreendimentoId) {
    conditions.push(eq(leads.empreendimentoId, filtros.empreendimentoId));
  }

  if (filtros?.corretorId) {
    conditions.push(eq(leads.corretorId, filtros.corretorId));
  }

  if (filtros?.status) {
    conditions.push(eq(leads.status, filtros.status as any));
  }

  if (filtros?.origem) {
    conditions.push(eq(leads.origem, filtros.origem as any));
  }

  let query = db.select().from(leads);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  query = query.orderBy(desc(leads.createdAt)) as any;

  if (filtros?.limite) {
    query = query.limit(filtros.limite) as any;
  }

  if (filtros?.offset) {
    query = query.offset(filtros.offset) as any;
  }

  return query;
}

export async function obterLeadPorId(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function atualizarLead(id: number, data: Partial<InsertLead>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(leads).set(data).where(eq(leads.id, id));
}

export async function contarLeads(filtros?: {
  empreendimentoId?: number;
  status?: string;
  origem?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions = [];

  if (filtros?.empreendimentoId) {
    conditions.push(eq(leads.empreendimentoId, filtros.empreendimentoId));
  }

  if (filtros?.status) {
    conditions.push(eq(leads.status, filtros.status as any));
  }

  if (filtros?.origem) {
    conditions.push(eq(leads.origem, filtros.origem as any));
  }

  let query = db.select({ count: count() }).from(leads);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  const result = await query;
  return result[0]?.count || 0;
}

// ============================================================================
// DOMMUS AUDITORIA
// ============================================================================

export async function criarDommusAuditoria(data: InsertDommusAuditoria) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(dommusAuditoria).values(data);
}

export async function obterDommusAuditoriaPorLeadId(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(dommusAuditoria)
    .where(eq(dommusAuditoria.leadId, leadId))
    .orderBy(desc(dommusAuditoria.createdAt))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function atualizarDommusAuditoria(
  id: number,
  data: Partial<InsertDommusAuditoria>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(dommusAuditoria)
    .set(data)
    .where(eq(dommusAuditoria.id, id));
}

// ============================================================================
// EVENTOS (TRACKING)
// ============================================================================

export async function criarEvento(data: InsertEvento) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(eventos).values(data);
}

// ============================================================================
// CONSENTIMENTO LOGS
// ============================================================================

export async function criarConsentimentoLog(data: InsertConsentimentoLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(consentimentoLogs).values(data);
}

// ============================================================================
// INTERAÇÕES LEAD
// ============================================================================

export async function criarInteracaoLead(data: InsertInteracaoLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(interacoesLead).values(data);
}

export async function obterInteracoesLead(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(interacoesLead)
    .where(eq(interacoesLead.leadId, leadId))
    .orderBy(desc(interacoesLead.createdAt));
}
