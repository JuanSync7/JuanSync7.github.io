import { defineCollection, z } from 'astro:content';
import lessonTaxonomy from '../config/lesson-taxonomy.json';
import trackers from '../config/trackers.json';
import { RADAR_KINDS, RADAR_LEGACY_FIGURES, RADAR_PIECE_ID, RADAR_VERDICTS } from '../data/radar';

// Shared art tokens — one definition for the ArticleArt motif/background, used by
// both `learn` (the canonical hero art) and `blog` (so a post can match its article).
const artMotif = z.enum(['loop', 'flow', 'lattice', 'orbit', 'stack', 'wave', 'mesh', 'terminal', 'detect', 'pixel', 'scatter', 'vortex', 'hub', 'blueprint']);
const artBg = z.enum(['auto', 'none', 'fan', 'burst', 'tunnel', 'cube', 'lens']);

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    category: z.enum(['silicon', 'software', 'tutorials', 'thoughts', 'projects']),
    date: z.coerce.date(),
    readTime: z.string(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    size: z.enum(['large', 'medium', 'small']).default('small'),
    art: artMotif.optional(),
    bg: artBg.optional(),
    /** The post's cover: a figure id in src/figures (group 'cover'), or a template instance
     *  `<template>~<seed>`. figures:check enforces that it exists, is unique, and differs in
     *  style from its date neighbours. */
    cover: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*(~(0|[1-9]\d{0,8}))?$/).optional(),
  }),
});

const releases = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
  }),
});

// Learn articles: long explainers, each shelved under one topic of the library's taxonomy. `cover`
// is a figure id (or a template instance) drawn as the hero and on every card; `featured` puts the
// article on the library page's shelf; `tracker` names the weekly tracker that follows the same
// ground. The schema is strict: a key it does not name (the old `subject`) fails the build.

const learn = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
    /** The shelf's drawing, when it is not the cover, and two captions under it: what to look at. */
    shelfFigure: z.string().optional(),
    shelfNotes: z.tuple([z.string(), z.string()]).optional(),
    eyebrow: z.string().optional(),
    tracker: z.string().refine((id) => trackers.some((tracker) => tracker.id === id), 'Unknown tracker').optional(),
    art: artMotif.optional(),
    bg: artBg.optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.string().refine((id) => lessonTaxonomy.categories.some((category) => category.id === id), 'Unknown topic'),
    tags: z.array(z.string().refine((id) => lessonTaxonomy.tags.some((tag) => tag.id === id), 'Unknown tag')).min(1).max(5).refine((tags) => new Set(tags).size === tags.length, 'Duplicate tags').optional(),
    related: z.array(z.string()).optional(),
  }).strict(),
});

// One lesson per file, named <date>-<slug>.yaml: the blog's lesson log reads them all.
const lessons = defineCollection({
  type: 'data',
  schema: z.object({
    date: z.coerce.date(),
    tag: z.string(),
    category: z.string().refine((id) => lessonTaxonomy.categories.some((category) => category.id === id), 'Unknown lesson category'),
    tags: z.array(z.string().refine((id) => lessonTaxonomy.tags.some((tag) => tag.id === id), 'Unknown lesson tag')).min(1).max(5).refine((tags) => new Set(tags).size === tags.length, 'Duplicate lesson tags'),
    title: z.string(),
    why: z.string(),
    problem: z.string().min(1).optional(),
    cause: z.string().min(1).optional(),
    steps: z.array(z.string().min(1)).min(1).optional(),
    solution: z.string().min(1).optional(),
    verification: z.string().min(1).optional(),
    limitations: z.string().min(1).optional(),
  }),
});

// The repo radar: one file per published piece, named <day>-<slug>.md, written only by `npm run radar:sync`
// from the experience vault (its first front-matter line says so). A day has one `main` article, at most one
// `search` report and any number of `sub` articles; the day's sources and picks are src/data/radar/ledger.json.
// A main piece's `figure` is its own scene (its id) or, for an older piece, a legacy shared scene; the sync holds
// which. Strict: a key the sync does not write fails the build.
const radar = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    kind: z.enum(RADAR_KINDS),
    category: z.string().refine((id) => lessonTaxonomy.categories.some((category) => category.id === id), 'Unknown category'),
    tags: z.array(z.string().refine((id) => lessonTaxonomy.tags.some((tag) => tag.id === id), 'Unknown tag')).min(1).max(5).refine((tags) => new Set(tags).size === tags.length, 'Duplicate tags'),
    repo: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/).optional(),
    verdict: z.enum(RADAR_VERDICTS).optional(),
    figure: z.union([z.enum(RADAR_LEGACY_FIGURES), z.string().regex(RADAR_PIECE_ID)]).optional(),
  }).strict(),
});

export const collections = { blog, releases, learn, lessons, radar };

