import {defineArrayMember, defineField, defineType} from 'sanity'
import {imageWithAlt} from './fields'

export const course = defineType({
  name: 'course',
  title: 'Course',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'summary', type: 'text', rows: 4, validation: (rule) => rule.required()}),
    imageWithAlt('coverImage', 'Cover image'),
    defineField({
      name: 'level',
      type: 'string',
      options: {
        list: [
          {title: 'Beginner', value: 'beginner'},
          {title: 'Intermediate', value: 'intermediate'},
          {title: 'Advanced', value: 'advanced'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price (USD)',
      type: 'number',
      description: 'Enter 0 for a free course.',
      validation: (rule) => rule.required().min(0).precision(2),
    }),
    defineField({name: 'popular', type: 'boolean', initialValue: false}),
    defineField({
      name: 'studentCount',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: 'learningOutcomes',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'learningOutcome',
          title: 'Learning outcome',
          type: 'object',
          fields: [
            defineField({
              name: 'icon',
              type: 'string',
              description: 'The icon name used to represent this outcome.',
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'description', type: 'text', rows: 2, validation: (rule) => rule.required()}),
          ],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'instructor',
      type: 'reference',
      to: [{type: 'instructor'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      type: 'reference',
      to: [{type: 'category'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'modules',
      type: 'array',
      description: 'Drag modules to change their order in the course.',
      of: [defineArrayMember({type: 'module'})],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'instructor.name', media: 'coverImage'}},
})
