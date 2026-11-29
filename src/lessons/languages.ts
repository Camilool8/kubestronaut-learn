/*
 * The languages a lesson's code panel can show (def.code.language). Each has a line tokenizer in src/client/syntax.ts;
 * `text` is shown uncoloured. Add a language here and syntax.ts will not compile until it has a tokenizer.
 */
export const CODE_LANGUAGES = ["yaml", "helm", "dockerfile", "shell", "json", "toml", "ini", "go", "text"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];
