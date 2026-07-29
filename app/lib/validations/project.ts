import { z } from "zod";

const localizedStringSchema = z.object({
  eng: z.string().trim().min(1, "English text is required"),
  sv: z.string().trim().min(1, "Swedish text is required"),
});

const linkSchema = z.object({
  text: z.string().trim().min(1, "Link text is required"),
  link: z.string().trim().url("Must be a valid URL"),
});

export const projectSchema = z.object({
  title: localizedStringSchema,
  description: localizedStringSchema,
  year: z
    .number()
    .int("Year must be a whole number")
    .min(1970, "Year is too far in the past")
    .max(new Date().getFullYear() + 1, "Year can't be in the future"),
  techStack: z.array(z.string().trim().min(1)).optional(),
  links: z.array(linkSchema).optional(),
  image: z.string().trim().min(1, "Image is required"),
  imageAlt: z.string().trim().min(1, "Image alt text is required"),
});

export const updateProjectSchema = projectSchema.partial();
