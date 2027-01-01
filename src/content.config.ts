// Content collections. Every YAML file in src/data/ is validated here, so a typo
// or a missing field fails the build instead of shipping a broken page.
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { imageFiles } from './lib/image-files';

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');
const image = z.enum(imageFiles);
const text = z.string().min(1);

const profile = defineCollection({
  loader: file('src/data/profile.yaml'),
  schema: z.object({
    name: text,
    linkedin: z.object({ url: z.url(), label: text }),
    github: z.object({ url: z.url(), label: text }),
    email: z.object({ user: text, domain: text, subject: text }),
    nav: z.array(z.object({ label: text, href: z.string().startsWith('#') })),
    headings: z.object({
      results: text,
      experience: text,
      education: text,
      recommendations: text,
      recommendationsHint: text,
    }),
    hero: z.object({
      headline: z.array(text).min(1),
      sub: text,
      location: text,
      educationLink: text,
      globe: z.object({ poster: image, description: text }),
      headshot: image,
      statement: z.object({ main: text, support: z.array(z.object({ lead: text, rest: text })).min(1) }),
      goDeeper: z.object({
        heading: text,
        pills: z
          .array(
            z.object({
              icon: z.enum(['terminal', 'shield']),
              title: text,
              description: text,
              tag: text,
              // Same-site page only: a link pill. Without it the pill is a plain card.
              href: z.string().regex(/^\/[a-z0-9-]+\/$/).optional(),
            }),
          )
          .min(1),
      }),
      experienceLead: text,
      experienceList: z.array(text),
    }),
    about: z.object({
      heading: text,
      lead: text,
      body: text,
      more: z.array(text).min(1),
    }),
    contactPopup: z.object({
      heading: text,
      intro: text,
      linkedinLabel: text,
      githubLabel: text,
      emailLabel: text,
      copyLabel: text,
      copiedLabel: text,
      replyNote: text,
    }),
    contact: z.object({
      heading: text,
      intro: text,
      emailButton: text,
      linkedinButton: text,
      githubButton: text,
      rows: z.object({
        openTo: z.object({
          label: text,
          groups: z.array(z.object({ label: text, description: text })).min(1),
        }),
        replyTime: z.object({ label: text, value: text }),
        where: z.object({
          label: text,
          places: z.array(z.object({ state: z.string().length(2), cities: z.array(text).min(1) })),
          also: text,
        }),
      }),
    }),
    footer: z.array(
      z.union([
        text,
        z
          .object({
            text,
            cursorAfter: text,
            // A same-site link after the text, joined with " · " (the Security page).
            link: z.object({ label: text, href: z.string().regex(/^\/[a-z0-9-]+\/$/) }).optional(),
          })
          .refine((l) => l.text.includes(l.cursorAfter), { message: 'cursorAfter must appear in text' }),
        // A data credit: text with [label](https://...) links (RichText.astro).
        z.object({ credit: text }),
      ]),
    ),
  }),
});

const results = defineCollection({
  loader: file('src/data/results.yaml'),
  schema: z.object({ value: text, label: text, source: text }),
});

const competencies = defineCollection({
  loader: file('src/data/competencies.yaml'),
  schema: z
    .object({
      heading: text,
      highlighted: z.array(text),
      // Labelled blocks (Skills, Tools), each holding the group rows.
      blocks: z
        .array(
          z.object({
            name: text,
            groups: z.array(z.object({ name: text, items: z.array(text).min(1) })).min(1),
          }),
        )
        .min(1),
      showAllLabel: text,
      showFewerLabel: text,
    })
    .refine(
      (c) => c.highlighted.every((h) => c.blocks.some((b) => b.groups.some((g) => g.items.includes(h)))),
      'Every highlighted item must also appear in a group',
    )
    .refine((c) => {
      const all = c.blocks.flatMap((b) => b.groups.flatMap((g) => g.items));
      return new Set(all).size === all.length;
    }, 'No item may appear in more than one group'),
});

const role = z.object({
  id: text,
  title: text,
  start: yearMonth,
  end: yearMonth.nullable(),
  location: text.optional(),
  workplace: z.enum(['On-site', 'Hybrid', 'Remote']).optional(),
  lead: text.optional(),
  /** Role Overview sentence (after the optional lead). */
  summary: text,
  /** Role Overview bullets, under the sentence. */
  overviewBullets: z.array(text).optional(),
  /** Key accomplishments. **…** marks a metric shown semi-bold. */
  bullets: z.array(text).optional(),
  skills: z.array(text).optional(),
});

const roles = defineCollection({
  loader: file('src/data/roles.yaml'),
  schema: z
    .object({
      name: text,
      logo: image.optional(),
      initials: z.string().max(3).optional(),
      pills: z
        .array(
          z.object({
            label: text,
            kind: z.enum(['neutral', 'acquired', 'award']),
            href: z.url().optional(),
          }),
        )
        .optional(),
      roles: z.array(role).min(1),
    })
    .refine((c) => c.logo || c.initials, 'A company needs a logo or initials'),
});

const education = defineCollection({
  loader: file('src/data/education.yaml'),
  schema: z.object({
    school: text,
    logo: image,
    degrees: z.array(
      z
        .object({
          id: text,
          title: text,
          detail: text.optional(),
          note: text.optional(),
          // Either one flat list, or labelled groups (MBA: Core / Concentration
          // Classes). Groups are flattened into `coursework` below, so the toggle
          // count and the search index read one list either way.
          coursework: z.array(text).optional(),
          courseworkGroups: z.array(z.object({ name: text, items: z.array(text).min(1) })).min(1).optional(),
        })
        .refine((d) => !(d.coursework && d.courseworkGroups), 'Use coursework or courseworkGroups, not both')
        .transform((d) => ({ ...d, coursework: d.coursework ?? d.courseworkGroups?.flatMap((g) => g.items) }))
        // The pills' stagger classes run k0..k18 (motion.css), and no class may repeat.
        .refine((d) => (d.coursework?.length ?? 0) <= 19, 'At most 19 coursework items (stagger classes k0..k18)')
        .refine((d) => new Set(d.coursework).size === (d.coursework?.length ?? 0), 'A coursework item is listed twice'),
    ),
  }),
});

const recommendations = defineCollection({
  loader: file('src/data/recommendations.yaml'),
  schema: z.object({
    name: text,
    title: text,
    linkedin: z.url(),
    photo: image,
    date: z.coerce.date(),
    relation: text,
    quote: text,
  }),
});

const howIWork = defineCollection({
  loader: file('src/data/howIWork.yaml'),
  schema: z.object({
    heading: text,
    lead: text,
    items: z.array(z.object({ title: text, text })),
  }),
});

const trips = defineCollection({
  loader: file('src/data/trips.yaml'),
  schema: z.object({ place: text, country: text, photo: image }),
});

const gallery = defineCollection({
  loader: file('src/data/gallery.yaml'),
  schema: z.object({
    portrait: image,
    heading: text,
    paragraphs: z.array(text).min(1),
    photographyHeading: text,
    photos: z.array(z.object({ file: image, caption: text })).min(2),
  }),
});


const beyond = defineCollection({
  loader: file('src/data/beyond.yaml'),
  schema: z.object({
    heading: text,
    intro: text,
    tripsHeading: text,
    hobbies: z
      .object({
        heading: text,
        featured: z.array(text).min(1),
        showAllLabel: text,
        showFewerLabel: text,
        groups: z
          .array(
            z.object({
              name: text,
              kind: z.enum(['Podcast', 'Interest', 'Book', 'Music']),
              items: z.array(z.object({ name: text, by: text.optional() })).min(1),
            }),
          )
          .min(1),
      })
      .refine((h) => h.featured.every((f) => h.groups.some((g) => g.items.some((i) => i.name === f))), {
        message: 'Every featured hobby must match an item in a group',
      }),
  }),
});

const search = defineCollection({
  loader: file('src/data/search.yaml'),
  schema: z.object({
    inputLabel: text,
    placeholder: text,
    closeLabel: text,
    closeText: text,
    jumpHeading: text,
    resultsHeading: text,
    noResults: text.includes('{q}'),
    suggestions: z.array(text).min(1),
    jumpTo: z.array(
      z
        .object({
          title: text,
          sub: text.optional(),
          target: text.optional(),
          action: z.enum(['contact', 'linkedin', 'github']).optional(),
          // Extra search words for a section jump (not shown).
          keywords: text.optional(),
        })
        .refine((j) => !!j.target !== !!j.action, 'Give a jump either a target or an action'),
    ),
    about: z.object({ title: text, sub: text }),
    recognition: z.object({ company: text, sub: text, keywords: text }),
    education: z.object({
      school: z.object({ sub: text, keywords: text }),
      degrees: z.record(z.string(), z.object({ sub: text, coursework: text.optional() })),
    }),
    // sub: the Contact "Open to" row's subtitle in search (default: the group labels).
    contact: z.object({ keywords: text, sub: text.optional() }),
  }),
});

export const collections = {
  search,
  profile,
  results,
  competencies,
  roles,
  education,
  recommendations,
  howIWork,
  trips,
  gallery,
  beyond,
};
