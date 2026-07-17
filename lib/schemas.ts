import { z } from "zod";

export const toneEnum = z.enum(["professional", "startup", "friendly", "confident"]);

export const coverLetterSchema = z.object({
  jobDescription: z
    .string()
    .min(40, "Add a bit more detail — at least 40 characters."),
  resume: z.string().min(40, "Add a bit more detail — at least 40 characters."),
  tone: toneEnum,
});
export type CoverLetterFormValues = z.infer<typeof coverLetterSchema>;
