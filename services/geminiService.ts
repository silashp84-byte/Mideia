import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GEMINI_IMAGE_MODEL, VEO_VIDEO_MODEL } from '../constants';
import { ErrorMessage } from '../types';

// Helper function for base64 decoding (as provided in guidance)
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Global variable to store the last reported API key status
let lastApiKeyStatus: boolean | null = null;

export async function checkApiKeyStatus(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.aistudio || !window.aistudio.hasSelectedApiKey) {
    // In a non-browser environment or if aistudio API is not available, assume true or handle differently.
    // For this context, we'll assume true if the API isn't available to prevent blocking.
    return true;
  }
  try {
    const hasSelected = await window.aistudio.hasSelectedApiKey();
    lastApiKeyStatus = hasSelected;
    return hasSelected;
  } catch (error) {
    console.error("Error checking API key selection status:", error);
    lastApiKeyStatus = false;
    return false; // Assume not selected on error
  }
}

async function getGeminiClient(): Promise<GoogleGenAI> {
  // Always check the latest status before creating the client
  if (lastApiKeyStatus === false) {
    throw new Error('API key not selected. Please select an API key.');
  }

  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export async function generateImage(prompt: string): Promise<string> {
  try {
    const ai = await getGeminiClient();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_IMAGE_MODEL,
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K", // Default to 1K for general use
        },
      },
    });

    for (const candidate of response.candidates || []) {
      for (const part of candidate.content.parts || []) {
        if (part.inlineData) {
          const base64EncodeString: string = part.inlineData.data;
          return `data:image/png;base64,${base64EncodeString}`;
        }
      }
    }
    throw new Error('No image data found in the response.');

  } catch (error: any) {
    console.error('Error generating image:', error);
    if (error.message.includes('Requested entity was not found.')) {
      lastApiKeyStatus = false; // Reset status if key is invalid/expired
      throw new Error('Your API key might be invalid or expired. Please select a new API key from a paid GCP project.');
    }
    throw new Error(`Image generation failed: ${error.message || 'Unknown error'}`);
  }
}

export async function generateVideo(prompt: string): Promise<string> {
  try {
    const ai = await getGeminiClient();
    let operation = await ai.models.generateVideos({
      model: VEO_VIDEO_MODEL,
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9',
      },
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error('No video URL found in the response.');
    }

    // The download link needs the API key appended for fetching the actual video bytes
    const videoUrl = `${downloadLink}&key=${process.env.API_KEY}`;
    return videoUrl;

  } catch (error: any) {
    console.error('Error generating video:', error);
    if (error.message.includes('Requested entity was not found.')) {
      lastApiKeyStatus = false; // Reset status if key is invalid/expired
      throw new Error('Your API key might be invalid or expired. Please select a new API key from a paid GCP project.');
    }
    throw new Error(`Video generation failed: ${error.message || 'Unknown error'}`);
  }
}

// Function to decode audio data from base64 (as provided in guidance)
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
