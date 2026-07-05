export type ReadmeTemplate = "starter" | "launch" | "opensource";

export type ReadmeOptions = {
  repositoryName: string;
  description: string;
  techStack: string;
  features: string;
  installation: string;
  usage: string;
  license: string;
  template: ReadmeTemplate;
  includeBadges: boolean;
  includeEmoji: boolean;
  includeToc: boolean;
  includeScreenshot: boolean;
  includeContributing: boolean;
  includeTree: boolean;
};

const emoji = {
  sparkles: "✨",
  rocket: "🚀",
  wrench: "🔧",
  shield: "🛡️",
  laptop: "💻",
  chart: "📈",
  tree: "🌳",
  camera: "📸",
  hand: "🤝",
};

function escapeLines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatList(lines: string) {
  return escapeLines(lines)
    .map((item) => `- ${item}`)
    .join("\n");
}

function buildProjectTree(repositoryName: string) {
  return `\n\`\`\`text\n${repositoryName}/\n${"\\u251C"}── src/\n${"\\u251C"}── public/\n${"\\u251C"}── package.json\n${"\\u2514"}── README.md\n\`\`\`\n`;
}

export function generateReadmeMarkdown(options: ReadmeOptions) {
  const { repositoryName, description, techStack, features, installation, usage, license, template, includeBadges, includeEmoji, includeToc, includeScreenshot, includeContributing, includeTree } = options;
  const title = includeEmoji ? `${emoji.sparkles} ${repositoryName}` : repositoryName;
  const badgeText = includeBadges
    ? ["TypeScript", "Next.js", "MIT"].join(" • ")
    : "";
  const techList = formatList(techStack);
  const featureList = formatList(features);
  const installList = escapeLines(installation).map((line) => `\`${line}\``).join("\n");
  const usageList = escapeLines(usage).map((line) => `\`${line}\``).join("\n");
  const intro = `${description}\n\n${template === "launch" ? `${emoji.rocket} Built for fast iteration and delightful user experiences.` : template === "opensource" ? `${emoji.shield} Open-source, polished, and ready to extend.` : `${emoji.laptop} A practical, production-ready starting point for your next idea.`}`;

  const sections = [
    `# ${title}`,
    includeBadges && badgeText ? `\n${badgeText}\n` : "",
    intro,
    includeToc
      ? `\n## Table of Contents\n\n- [Overview](#overview)\n- [Tech Stack](#tech-stack)\n- [Features](#features)\n- [Installation](#installation)\n- [Usage](#usage)\n- [Contributing](#contributing)\n- [License](#license)\n`
      : "",
    `\n## Overview\n\n${description}`,
    `\n## Tech Stack\n\n${techList || "- TypeScript\n- Next.js\n- Tailwind CSS"}`,
    `\n## Features\n\n${featureList || "- Intuitive experience\n- Clean architecture\n- Fast setup"}`,
    `\n## Installation\n\n${installList || "```bash\nnpm install\n```"}`,
    `\n## Usage\n\n${usageList || "```bash\nnpm run dev\n```"}`,
    includeScreenshot ? `\n## Screenshots\n\n![Preview](https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80)\n` : "",
    includeContributing
      ? `\n## Contributing\n\nContributions are welcome. Please open an issue or submit a pull request with a clear description of the change.\n`
      : "",
    includeTree ? `\n## Project Structure\n\n${buildProjectTree(repositoryName)}` : "",
    `\n## License\n\nThis project is licensed under the ${license || "MIT"} license.\n`,
  ].filter(Boolean);

  return sections.join("\n");
}
