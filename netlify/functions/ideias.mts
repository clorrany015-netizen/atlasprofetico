import { asc } from "drizzle-orm";
import initialIdeas from "../../assets/atlas-ideias-import.json" with { type: "json" };
import { db } from "../../db/index.js";
import { ideas } from "../../db/schema.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: corsHeaders });

const asText = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

const normalizeIdeas = (payload: unknown[]) =>
  payload.map((item, position) => {
    const record = item && typeof item === "object" ? item as Record<string, unknown> : {};
    const id = asText(record.id).trim();

    if (!id || !asText(record.ideia).trim()) {
      throw new Error("INVALID_IDEA");
    }

    return {
      id,
      idea: asText(record.ideia),
      character: asText(record.personagem),
      problem: asText(record.problema),
      theme: asText(record.tema),
      pillar: asText(record.pilar),
      promise: asText(record.promessa),
      hypothesis: asText(record.hipotese),
      priority: asText(record.prioridade),
      status: asText(record.status) || "NÃO TESTADO",
      position,
    };
  });

export default async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    if (request.method === "GET") {
      let rows = await db.select().from(ideas).orderBy(asc(ideas.position));

      if (rows.length === 0) {
        await db.insert(ideas).values(normalizeIdeas(initialIdeas.ideias)).onConflictDoNothing();
        rows = await db.select().from(ideas).orderBy(asc(ideas.position));
      }

      return json(
        rows.map((row) => ({
          id: row.id,
          ideia: row.idea,
          personagem: row.character,
          problema: row.problem,
          tema: row.theme,
          pilar: row.pillar,
          promessa: row.promise,
          hipotese: row.hypothesis,
          prioridade: row.priority,
          status: row.status,
        })),
      );
    }

    if (request.method === "POST") {
      let payload: unknown;

      try {
        payload = await request.json();
      } catch {
        return json({ error: "JSON inválido no corpo da requisição." }, 400);
      }

      if (!Array.isArray(payload)) {
        return json({ error: "Esperado um array de ideias." }, 400);
      }

      const normalized = normalizeIdeas(payload);

      if (new Set(normalized.map((item) => item.id)).size !== normalized.length) {
        return json({ error: "Cada ideia precisa ter um ID único." }, 400);
      }

      await db.transaction(async (transaction) => {
        await transaction.delete(ideas);
        if (normalized.length > 0) {
          await transaction.insert(ideas).values(normalized);
        }
      });

      return json(payload);
    }

    return json({ error: "Método não permitido." }, 405);
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_IDEA") {
      return json({ error: "Cada item precisa ter ID e ideia." }, 400);
    }

    console.error("Erro na função ideias:", error);
    return json({ error: "Erro interno ao acessar o banco de dados." }, 500);
  }
};

export const config = {
  path: ["/ideias", "/.netlify/functions/ideias"],
};
