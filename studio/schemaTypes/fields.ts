import {defineArrayMember, defineField, defineType} from 'sanity'

export function imageWithAlt(name: string, title: string) {
  return defineField({
    name,
    title,
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Alternative text',
        type: 'string',
        description: 'Describe the image for someone who cannot see it.',
        validation: (rule) => rule.required(),
      }),
    ],
    validation: (rule) => rule.required().assetRequired(),
  })
}

export const portableText = defineType({
  name: 'portableText',
  title: 'Rich text',
  type: 'array',
  of: [defineArrayMember({type: 'block'})],
})
