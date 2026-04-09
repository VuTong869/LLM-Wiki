/**
 * Google Gemini LLM provider implementation.
 * Uses the official @google/genai SDK.
 */

import { GoogleGenAI } from "@google/genai";
import type { LLMProvider, LLMMessage, LLMTool } from "../utils/provider.js";

export class GeminiProvider implements LLMProvider {
  protected readonly client: any;
  protected readonly model: string;

  constructor(model: string, apiKey?: string) {
    this.model = model;
    const resolvedKey = apiKey ?? process.env.GEMINI_API_KEY ?? "";
    // Note: The SDK constructor allows passing an apiKey explicitly.
    this.client = new GoogleGenAI({ apiKey: resolvedKey });
  }

  private constructConfig(system: string, maxTokens: number, tools?: LLMTool[]) {
    const config: any = {
      systemInstruction: system,
      maxOutputTokens: maxTokens,
    };
    if (tools && tools.length > 0) {
      config.tools = [
        {
          functionDeclarations: tools.map((t) => ({
            name: t.name,
            description: t.description,
            parameters: t.input_schema,
          })),
        },
      ];
    }
    return config;
  }

  private constructContents(messages: LLMMessage[]) {
    return messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  }

  async complete(
    system: string,
    messages: LLMMessage[],
    maxTokens: number
  ): Promise<string> {
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: this.constructContents(messages),
      config: this.constructConfig(system, maxTokens),
    });

    return response.text || "";
  }

  async stream(
    system: string,
    messages: LLMMessage[],
    maxTokens: number,
    onToken?: (text: string) => void
  ): Promise<string> {
    const stream = await this.client.models.generateContentStream({
      model: this.model,
      contents: this.constructContents(messages),
      config: this.constructConfig(system, maxTokens),
    });

    let fullText = "";
    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onToken?.(text);
      }
    }
    return fullText;
  }

  async toolCall(
    system: string,
    messages: LLMMessage[],
    tools: LLMTool[],
    maxTokens: number
  ): Promise<string> {
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: this.constructContents(messages),
      config: this.constructConfig(system, maxTokens, tools),
    });

    // Check for functionCalls either in response.functionCalls or deep inside the candidates
    if (response.functionCalls && response.functionCalls.length > 0) {
      const call = response.functionCalls[0];
      return JSON.stringify(call.args || {});
    }

    // Fallback: the SDK may expose it differently on edge cases
    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.functionCall) {
        return JSON.stringify(part.functionCall.args || {});
      }
    }

    return response.text || "";
  }
}
