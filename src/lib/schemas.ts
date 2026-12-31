import { z } from "zod";

export const toneEnum = z.enum([
  "professional",
  "startup",
  "friendly",
  "confident",
]);

export const JOB_DESCRIPTION_MIN_LENGTH = 40;
export const JOB_DESCRIPTION_MAX_LENGTH = 6000;
export const RESUME_MIN_LENGTH = 40;
export const RESUME_MAX_LENGTH = 20000;

export const coverLetterSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(
      JOB_DESCRIPTION_MIN_LENGTH,
      `Add a bit more detail — at least ${JOB_DESCRIPTION_MIN_LENGTH} characters.`
    )
    .max(
      JOB_DESCRIPTION_MAX_LENGTH,
      `Job description is too long — max ${JOB_DESCRIPTION_MAX_LENGTH.toLocaleString()} characters.`
    ),
  resume: z
    .string()
    .trim()
    .min(
      RESUME_MIN_LENGTH,
      `Add a bit more detail — at least ${RESUME_MIN_LENGTH} characters.`
    )
    .max(
      RESUME_MAX_LENGTH,
      `Resume is too long — max ${RESUME_MAX_LENGTH.toLocaleString()} characters.`
    ),
  tone: toneEnum,
});

export type CoverLetterFormValues = z.infer<typeof coverLetterSchema>;
