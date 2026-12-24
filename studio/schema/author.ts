import { defineField, defineType } from 'sanity'

export const author = defineType({
  name: 'author', title: 'Author', type: 'document',
  description: 'Real people only. The name, role and bio are published with every story they write.',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'role', type: 'string', description: 'For example: Food writer, Kolhapur' }),
    defineField({ name: 'bio', type: 'text', rows: 3, description: 'First-hand experience that qualifies them to write about this.' }),
    defineField({ name: 'url', title: 'Profile link', type: 'url' }),
  ],
})
