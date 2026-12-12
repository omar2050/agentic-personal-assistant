import { randomUUID } from "node:crypto";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { getPineconeIndex } from "./pinecone.js";

export const ingestData = async (filePath) => {
  const loader = new PDFLoader(filePath);
  const docs = await loader.load();

  const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 200 });
  const chunks = await splitter.splitDocuments(docs);

  const index = getPineconeIndex();
  const documentId = randomUUID();
  const BATCH_SIZE = 96;
  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    await index.documents.upsert({
      documents: batch.map((chunk, batchIndex) => ({
        _id: `${documentId}#${i + batchIndex}`,
        chunk_text: chunk.pageContent,
      })),
    });
  }
  console.log("✅ Ingestion Complete!");
};
