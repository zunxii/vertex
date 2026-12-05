import {defineArrayMember, defineField, defineType} from 'sanity'
import {imageWithAlt} from './fields'

export const lesson = defineType({
  name: 'lesson',
  title: 'Lesson',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'videoUrl',
      title: 'Video URL',
      type: 'url',
      description: 'The URL of the lesson video on YouTube, Vimeo, or Bunny.',
      validation: (rule) => rule.required().uri({scheme: ['https']}),
    }),
    imageWithAlt('poster', 'Video poster'),
    defineField({
      name: 'durationSeconds',
      title: 'Duration in seconds',
      type: 'number',
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: 'freePreview',
      type: 'boolean',
      description: 'Displays a free preview label on the lesson.',
      initialValue: false,
    }),
    defineField({
      name: 'studentCount',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({name: 'notes', type: 'portableText'}),
    defineField({
      name: 'keyPoints',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.unique(),
    }),
    defineField({name: 'proTip', type: 'text', rows: 3}),
    defineField({
      name: 'resources',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'resource',
          title: 'Resource',
          type: 'object',
          fields: [
            defineField({
              name: 'type',
              type: 'string',
              options: {
                list: [
                  {title: 'Article', value: 'article'},
                  {title: 'Documentation', value: 'documentation'},
                  {title: 'Download', value: 'download'},
                  {title: 'Repository', value: 'repository'},
                  {title: 'Website', value: 'website'},
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'description', type: 'text', rows: 2, validation: (rule) => rule.required()}),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) => rule.required().uri({scheme: ['https', 'http']}),
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'type'}},
        }),
      ],
    }),
  ],
  preview: {select: {title: 'title', media: 'poster'}},
})
