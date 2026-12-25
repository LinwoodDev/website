import { file, glob } from "astro/loaders";
import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  // Type-check frontmatter using a schema
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    slug: z.string().optional(),
    discussion: z.number().int().positive().optional(),
    tags: z.array(z.string()).default([]),
    // Transform string to Date object
    date: z
      .string()
      .or(z.date())
      .transform((val) => new Date(val)),
    heroImage: z.string().optional(),
    unlisted: z.boolean().default(false),
    author: z.union([reference("authors"), z.array(reference("authors")).min(1)]),
  }),
});
const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.json" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    source: z.url(),
    website: z.url().optional(),
    translation: z.string().optional(),
    unlisted: z.boolean().default(false),
    logo: z.string().optional(),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
    status: z.enum(["paused", "wip"]).optional(),
    order: z.number().optional(),
  }),
});
const authors = defineCollection({
  loader: glob({ base: "./src/content/authors", pattern: "**/*.json" }),
  schema: z.object({
    name: z.string(),
    avatar: z.string().startsWith("/"),
    url: z.url(),
  }),
});

const libraries = defineCollection({
  loader: file("src/content/libraries.json", {}),
  schema: z.object({
    id: z.string(),
    description: z.string(),
    url: z.url(),
  }),
});

export const collections = { blog, projects, authors, libraries };
