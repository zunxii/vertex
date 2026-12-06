import {category} from './category'
import {course} from './course'
import {portableText} from './fields'
import {instructor} from './instructor'
import {lesson} from './lesson'
import {courseModule} from './module'
import {video} from './video'

export const schema = {
  types: [course, courseModule, lesson, instructor, category, portableText, video],
}
