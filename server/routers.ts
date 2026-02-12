import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  criarEmpreendimento,
  obterEmpreendimentos,
  obterEmpreendimentoPorSlug,
  atualizarEmpreendimento,
  criarLead,
  obterLeads,
  obterLeadPorId,
  atualizarLead,
  contarLeads,
  criarEvento,
  criarConsentimentoLog,
  obterInteracoesLead,
  criarInteracaoLead,
} from "./db";
import { TRPCError } from "@trpc/server";

// ============================================================================
// EMPREENDIMENTOS ROUTER
// ============================================================================

const empreendimentosRouter = router({
  listar: publicProcedure
    .input(
      z.object({
        ativo: z.boolean().optional(),
        destaque: z.boolean().optional(),
        status: z.string().optional(),
        linhaNegocios: z.number().optional(),
        limite: z.number().default(12),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return obterEmpreendimentos(input);
    }),

  obterPorSlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const empreendimento = await obterEmpreendimentoPorSlug(input.slug);
      if (!empreendimento) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Empreendimento não encontrado",
        });
      }
      return empreendimento;
    }),

  criar: protectedProcedure
    .input(
      z.object({
        nome: z.string(),
        slug: z.string(),
        descricao: z.string().optional(),
        descricaoCompleta: z.string().optional(),
        linhaNegocios: z.number(),
        precoInicial: z.string().optional(),
        precoFinal: z.string().optional(),
        parcelaInicial: z.string().optional(),
        endereco: z.string(),
        bairro: z.string(),
        cidade: z.string(),
        estado: z.string(),
        status: z.enum(["lançamento", "obras", "entregue"]),
        imagemPrincipalUrl: z.string().optional(),
        metaTitulo: z.string().optional(),
        metaDescricao: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem criar empreendimentos",
        });
      }

      return criarEmpreendimento(input as any);
    }),

  atualizar: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        dados: z.object({
          nome: z.string().optional(),
          descricao: z.string().optional(),
          status: z.enum(["lançamento", "obras", "entregue"]).optional(),
          precoInicial: z.string().optional(),
          ativo: z.boolean().optional(),
          destaque: z.boolean().optional(),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem atualizar empreendimentos",
        });
      }

      return atualizarEmpreendimento(input.id, input.dados as any);
    }),
});

// ============================================================================
// LEADS ROUTER
// ============================================================================

const leadsRouter = router({
  criar: publicProcedure
    .input(
      z.object({
        nome: z.string().min(1),
        email: z.string().email(),
        telefone: z.string().min(10),
        empreendimentoId: z.number().optional(),
        origem: z.enum([
          "homepage",
          "empreendimento",
          "landing_page",
          "whatsapp",
          "blog",
          "anuncio",
          "referencia",
          "outro",
        ]),
        campanha: z.string().optional(),
        canal: z.string().optional(),
        utmSource: z.string().optional(),
        utmMedium: z.string().optional(),
        utmCampaign: z.string().optional(),
        utmContent: z.string().optional(),
        utmTerm: z.string().optional(),
        consentimentoMarketing: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Extrair IP e User Agent da requisição
      const ip = (ctx.req.headers["x-forwarded-for"] as string) ||
        (ctx.req.headers["x-real-ip"] as string) ||
        ctx.req.socket?.remoteAddress ||
        "unknown";

      const userAgent = ctx.req.headers["user-agent"] as string;

      const leadData = {
        ...input,
        ip,
        userAgent,
        consentimentoData: input.consentimentoMarketing
          ? new Date()
          : undefined,
      };

      const result = await criarLead(leadData as any);

      // Registrar consentimento se fornecido
      if (input.consentimentoMarketing && result[0]?.insertId) {
        await criarConsentimentoLog({
          leadId: result[0].insertId as number,
          tipo: "marketing",
          consentido: true,
          ip,
          userAgent,
        } as any);
      }

      return result;
    }),

  listar: protectedProcedure
    .input(
      z.object({
        empreendimentoId: z.number().optional(),
        corretorId: z.number().optional(),
        status: z.string().optional(),
        origem: z.string().optional(),
        limite: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.role !== "corretor") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado",
        });
      }

      return obterLeads(input);
    }),

  obterPorId: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const lead = await obterLeadPorId(input.id);

      if (!lead) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lead não encontrado",
        });
      }

      if (
        ctx.user?.role !== "admin" &&
        ctx.user?.role !== "corretor"
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado",
        });
      }

      return lead;
    }),

  atualizar: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        dados: z.object({
          status: z.enum([
            "novo",
            "em_contato",
            "visita_agendada",
            "proposta",
            "fechado",
            "perdido",
          ]).optional(),
          corretorId: z.number().optional(),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.role !== "corretor") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado",
        });
      }

      return atualizarLead(input.id, input.dados as any);
    }),

  contar: protectedProcedure
    .input(
      z.object({
        empreendimentoId: z.number().optional(),
        status: z.string().optional(),
        origem: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.role !== "corretor") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado",
        });
      }

      return contarLeads(input);
    }),

  obterInteracoes: protectedProcedure
    .input(z.object({ leadId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.role !== "corretor") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado",
        });
      }

      return obterInteracoesLead(input.leadId);
    }),

  adicionarInteracao: protectedProcedure
    .input(
      z.object({
        leadId: z.number(),
        tipo: z.enum([
          "nota_interna",
          "chamada",
          "email",
          "whatsapp",
          "visita",
          "proposta",
        ]),
        descricao: z.string(),
        resultado: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin" && ctx.user?.role !== "corretor") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado",
        });
      }

      return criarInteracaoLead({
        ...input,
        corretorId: ctx.user?.id,
      } as any);
    }),
});

// ============================================================================
// TRACKING ROUTER
// ============================================================================

const trackingRouter = router({
  registrarEvento: publicProcedure
    .input(
      z.object({
        leadId: z.number().optional(),
        tipo: z.enum([
          "visualizacao",
          "clique",
          "formulario_enviado",
          "whatsapp_clicado",
          "telefone_clicado",
          "empreendimento_visualizado",
          "galeria_aberta",
        ]),
        pagina: z.string().optional(),
        elemento: z.string().optional(),
        empreendimentoId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const ip = (ctx.req.headers["x-forwarded-for"] as string) ||
        (ctx.req.headers["x-real-ip"] as string) ||
        ctx.req.socket?.remoteAddress ||
        "unknown";

      const userAgent = ctx.req.headers["user-agent"] as string;
      const referrer = ctx.req.headers["referer"] as string;

      return criarEvento({
        ...input,
        ip,
        userAgent,
        referrer,
      } as any);
    }),
});

// ============================================================================
// APP ROUTER
// ============================================================================

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  empreendimentos: empreendimentosRouter,
  leads: leadsRouter,
  tracking: trackingRouter,
});

export type AppRouter = typeof appRouter;
