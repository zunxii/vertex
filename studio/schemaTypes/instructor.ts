import {defineArrayMember, defineField, defineType} from 'sanity'
import {imageWithAlt} from './fields'

export const instructor = defineType({
  name: 'instructor',
  title: 'Instructor',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'name'},
      validation: (rule) => rule.required(),
    }),
    imageWithAlt('photo', 'Photo'),
    defineField({
      name: 'expertise',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({name: 'bio', title: 'Biography', type: 'portableText', validation: (rule) => rule.required().min(1)}),
  ],
  preview: {select: {title: 'name', media: 'photo'}},
})
