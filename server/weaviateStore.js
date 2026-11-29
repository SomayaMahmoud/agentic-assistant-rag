import crypto from "crypto";
import weaviate from "weaviate-client";
import { WeaviateStore } from "@langchain/weaviate";

let cachedStore = null;
const EMBEDDING_DIM = 384;

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function hashToken(token) {
  const digest = crypto.createHash("sha256").update(token).digest();
  return digest.readUInt32BE(0) % EMBEDDING_DIM;
}

function embedTextLocal(text) {
  const vec = new Float32Array(EMBEDDING_DIM);
  const tokens = tokenize(text);
  if (tokens.length === 0) {
    vec[0] = 1;
    return Array.from(vec);
  }

  const tf = new Map();
  for (const tok of tokens) {
    tf.set(tok, (tf.get(tok) || 0) + 1);
  }

  for (const [tok, count] of tf.entries()) {
    const idx = hashToken(tok);
    const weight = 1 + Math.log(count);
    vec[idx] += weight;
  }

  let norm = 0;
  for (let i = 0; i < EMBEDDING_DIM; i++) {
    norm += vec[i] * vec[i];
  }
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < EMBEDDING_DIM; i++) {
    vec[i] = vec[i] / norm;
  }

  return Array.from(vec);
}

class TempHashEmbeddings {
  async embedDocuments(texts) {
    return texts.map((t) => embedTextLocal(t));
  }

  async embedQuery(text) {
    return embedTextLocal(text);
  }
}

export async function getWeaviateStore() {
  if (cachedStore) return cachedStore;

  const rawUrl = process.env.WEAVIATE_URL?.trim();
  const weaviateApiKey = process.env.WEAVIATE_API_KEY?.trim();
  const indexName = (
    process.env.WEAVIATE_INDEX ||
    process.env.Weaviate_INDEX ||
    process.env.WEAVIATE_CLASS_NAME ||
    "DocumentChunk"
  ).trim();

  if (!rawUrl || !weaviateApiKey) {
    throw new Error("Missing WEAVIATE_URL or WEAVIATE_API_KEY in .env");
  }

  const clusterUrl = rawUrl
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");

  const client = await weaviate.connectToWeaviateCloud(clusterUrl, {
    authCredentials: new weaviate.ApiKey(weaviateApiKey),
    skipInitChecks: true,
  });

  const exists = await client.collections.exists(indexName);
  if (!exists) {
    await client.collections.create({
      name: indexName,
      properties: [{ name: "text", dataType: weaviate.configure.dataType.TEXT }],
      vectorIndexConfig: weaviate.configure.vectorIndex.hnsw(),
    });
  }

  const embeddings = new TempHashEmbeddings();

  cachedStore = await WeaviateStore.fromExistingIndex(embeddings, {
    client,
    indexName,
    textKey: "text",
  });

  return cachedStore;
}