import { GoogleGenAI, Type } from "@google/genai";
import { JobAnalysisResult } from "../types";

const apiKey = process.env.API_KEY;

if (!apiKey) {
  console.error("API_KEY is not defined in the environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

/**
 * Analyzes the fit between a resume and a job description.
 * Returns structured JSON data.
 */
export const analyzeJobFit = async (
  resumeText: string,
  jobDescription: string
): Promise<JobAnalysisResult> => {
  if (!apiKey) throw new Error("API Key missing");

  const prompt = `
    Analyze the following resume against the job description. 
    Provide a match score (0-100), a list of missing keywords/skills that are present in the job description but missing or weak in the resume, 
    specific actionable recommendations to improve the resume for this role, and a brief 1-sentence summary of the role.

    Resume:
    ${resumeText.substring(0, 8000)}

    Job Description:
    ${jobDescription.substring(0, 8000)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.NUMBER },
            missingKeywords: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            recommendations: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            roleSummary: { type: Type.STRING }
          },
          required: ["matchScore", "missingKeywords", "recommendations", "roleSummary"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as JobAnalysisResult;
  } catch (error) {
    console.error("Error analyzing job fit:", error);
    throw error;
  }
};

/**
 * Generates a cover letter based on resume and job description.
 */
export const generateCoverLetter = async (
  resumeText: string,
  jobDescription: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const prompt = `
    Write a professional, enthusiastic, and tailored cover letter for the following job description based on the candidate's resume.
    The tone should be confident but humble. Highlight the most relevant matching skills.
    Return ONLY the body of the letter. Do not include placeholders for date/address unless necessary context is missing.

    Resume:
    ${resumeText.substring(0, 5000)}

    Job Description:
    ${jobDescription.substring(0, 5000)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "Could not generate cover letter.";
  } catch (error) {
    console.error("Error generating cover letter:", error);
    throw error;
  }
};

/**
 * Improves a specific section of the resume (e.g., Summary or Experience description).
 */
export const optimizeResumeSection = async (
  currentContent: string,
  sectionType: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const prompt = `
    Rewrite and optimize the following ${sectionType} for a professional resume.
    Make it more impactful, use action verbs, and quantify achievements where possible.
    Keep the length similar but maximize impact.

    Current Content:
    ${currentContent}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || currentContent;
  } catch (error) {
    console.error("Error optimizing section:", error);
    throw error;
  }
};
