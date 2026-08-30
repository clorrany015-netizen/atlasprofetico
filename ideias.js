// Netlify Function: /.netlify/functions/ideias
//
// Guarda o Banco de Ideias do Atlas Profético no Netlify Blobs, para que
// os dados sejam os mesmos para qualquer pessoa que abrir o site publicado
// (em vez de ficarem presos no localStorage de um único navegador).
//
// GET  -> devolve o array de ideias salvo (ou [] se ainda não houver nada)
// POST -> recebe o array completo de ideias no corpo (JSON) e substitui
//         o que está salvo. O cliente (index.html) sempre envia o array
//         inteiro já atualizado — mantém a função simples e evita
//         condições de corrida complexas para um painel de uso interno.

const { getStore } = require("@netlify/blobs");

const STORE_NAME = "atlas-ideias";
const KEY = "ideias-data";

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  try {
    const store = getStore({ name: STORE_NAME, consistency: "strong" });

    if (event.httpMethod === "GET") {
      const data = (await store.get(KEY, { type: "json" })) || [];
      return { statusCode: 200, headers, body: JSON.stringify(data) };
    }

    if (event.httpMethod === "POST") {
      let payload;
      try {
        payload = JSON.parse(event.body || "[]");
      } catch (e) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "JSON inválido no corpo da requisição." }),
        };
      }
      if (!Array.isArray(payload)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "Esperado um array de ideias." }),
        };
      }
      await store.setJSON(KEY, payload);
      return { statusCode: 200, headers, body: JSON.stringify(payload) };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Método não permitido." }),
    };
  } catch (err) {
    console.error("Erro na função ideias:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Erro interno ao acessar o armazenamento." }),
    };
  }
};
