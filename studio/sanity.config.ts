import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { author } from './schema/author'
import { story } from './schema/story'

const kinds = [
  ['hub', 'Topic hubs'], ['destination', 'Destinations'], ['article', 'Articles'], ['recipe', 'Recipes'],
  ['itinerary', 'Itineraries'], ['package', 'Packages'], ['page', 'About, contact, legal'],
]

export default defineConfig({
  name: 'default',
  title: 'MOTX.in',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || '',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list().title('Content').items([
          ...kinds.map(([kind, title]) =>
            S.listItem().id(kind).title(title).child(
              S.documentList().id(kind).title(title).schemaType('story').filter('_type == "story" && kind == $kind').params({ kind }),
            )),
          S.divider(),
          S.documentTypeListItem('story').title('Everything'),
          S.documentTypeListItem('author').title('Authors'),
        ]),
    }),
    visionTool(),
  ],
  schema: { types: [story, author] },
})
