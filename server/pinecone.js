import { Pinecone } from "@pinecone-database/pinecone";

let index;

export const getPineconeIndex = () => {
  if (index) return index;

  const apiKey = process.env.PINECONE_API_KEY;
  const indexName = process.env.PINECONE_INDEX;

  if (!apiKey) {
    throw new Error("Missing PINECONE_API_KEY");
  }
  if (!indexName) {
    throw new Error("Missing PINECONE_INDEX");
  }

  const pinecone = new Pinecone({ apiKey });
  index = pinecone.index({
    name: indexName,
    namespace: process.env.PINECONE_NAMESPACE || "__default__",
  });

  return index;
};