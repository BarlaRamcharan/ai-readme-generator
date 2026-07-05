import { NextResponse } from "next/server";
import { z } from "zod";
import { generateReadmeMarkdown } from "@/lib/readme-generator";

const schema = z.object({
  repositoryName: z.string().min(2, "Repository name is required"),
  description: z.string().min(20, "Please add a fuller project description"),
  techStack: z.string().min(3, "Tell us the tech stack"),
  features: z.string().min(3, "Describe a few features"),
  installation: z.string().min(3, "Add installation commands"),
  usage: z.string().min(3, "Add usage instructions"),
  license: z.string().min(2, "Choose a license"),
  template: z.enum(["starter", "launch", "opensource"]),
  includeBadges: z.boolean().optional(),
  includeEmoji: z.boolean().optional(),
  includeToc: z.boolean().optional(),
  includeScreenshot: z.boolean().optional(),
  includeContributing: z.boolean().optional(),
  includeTree: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const options = {
      ...parsed.data,
      includeBadges: parsed.data.includeBadges ?? true,
      includeEmoji: parsed.data.includeEmoji ?? true,
      includeToc: parsed.data.includeToc ?? true,
      includeScreenshot: parsed.data.includeScreenshot ?? true,
      includeContributing: parsed.data.includeContributing ?? true,
      includeTree: parsed.data.includeTree ?? true,
    };
    const fallbackMarkdown = generateReadmeMarkdown(options);

    const geminiKey = process.env.GEMINI_API_KEY;
    const openAiKey = process.env.OPENAI_API_KEY;

    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Create a polished GitHub README in Markdown for a project called ${options.repositoryName}. Keep it concise, modern, and attractive. Use this context: description=${options.description}; techStack=${options.techStack}; features=${options.features}; installation=${options.installation}; usage=${options.usage}; license=${options.license}; template=${options.template}. Return only the markdown body.`,
                  },
                ],
              },
            ],
          }),
        },
      );

      if (response.ok) {
        const payload = await response.json();
        const markdown = payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (markdown) {
          return NextResponse.json({ markdown });
        }
      }
    }

    if (openAiKey) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are a senior technical writer creating a polished GitHub README.",
            },
            {
              role: "user",
              content: `Create a polished GitHub README in Markdown for ${options.repositoryName}. Use the details provided: description=${options.description}; techStack=${options.techStack}; features=${options.features}; installation=${options.installation}; usage=${options.usage}; license=${options.license}; template=${options.template}. Return only the markdown body.`,
            },
          ],
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const payload = await response.json();
        const markdown = payload?.choices?.[0]?.message?.content?.trim();
        if (markdown) {
          return NextResponse.json({ markdown });
        }
      }
    }

    return NextResponse.json({ markdown: fallbackMarkdown });
  } catch (error) {
    return NextResponse.json({ error: "Unable to generate the README right now." }, { status: 500 });
  }
}
