import { tool } from "langchain";
import { z } from "zod";
import { getPineconeIndex } from "./pinecone.js";

export const searchKnowledgeBase = tool(
  async ({ query }) => {
    console.log(`🔍 Agent is searching Pinecone for: "${query}"`);

    const result = await getPineconeIndex().documents.search({
      topK: 10,
      scoreBy: [{ type: "embed", fields: ["chunk_text"], query }],
      includeFields: ["chunk_text"],
    });
    const results = result.matches.filter(
      (match) => typeof match.chunk_text === "string"
    );

    // For demo purposes
    results.forEach((r, i) => {
      console.log(`Result ${i + 1}:`, r.chunk_text.slice(0, 200));
    });

    if (results.length === 0) {
      return "No relevant information found in the knowledge base.";
    }

    // Join the chunks so the LLM can read them as one context block
    return results.map((doc) => doc.chunk_text).join("\n\n---\n\n");
  },
  {
    name: "search_knowledge_base",
    description:
      "Searches the internal knowledge base for technical info and documentation. Use this when you need to find information from uploaded PDF documents.",
    schema: z.object({
      query: z.string().describe("The search query to look up in the knowledge base"),
    }),
  }
);
