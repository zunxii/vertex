import {defineArrayMember, defineField, defineType} from 'sanity'

function startSeconds() {
  return defineField({
    name: 'startSeconds',
    title: 'Start (seconds)',
    type: 'number',
    validation: (rule) => rule.required().min(0).precision(3),
  })
}

function orderedTimings(items: {startSeconds?: number}[] | undefined) {
  if (!items) return true
  return items.every((item, index) => index === 0 ||
    (item.startSeconds ?? -1) >= (items[index - 1].startSeconds ?? -1))
    || 'Entries must be ordered by start time.'
}

export const video = defineType({
  name: 'video',
  title: 'Video index',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({
      name: 'url',
      title: 'Canonical video URL',
      type: 'url',
      validation: (rule) => rule.required().uri({scheme: ['https']}),
    }),
    defineField({
      name: 'chapters',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'videoChapter',
          type: 'object',
          fields: [
            startSeconds(),
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required().min(1)}),
          ],
        }),
      ],
      validation: (rule) => rule.required().unique().custom(orderedTimings),
    }),
    defineField({
      name: 'chunks',
      title: 'Transcript chunks',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'videoChunk',
          type: 'object',
          fields: [
            startSeconds(),
            defineField({name: 'text', type: 'text', validation: (rule) => rule.required().min(1).max(400)}),
          ],
        }),
      ],
      validation: (rule) => rule.required().min(1).unique().custom(orderedTimings),
    }),
  ],
  preview: {select: {title: 'url'}},
})
