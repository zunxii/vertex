import { defineQuery } from "next-sanity";

export const COURSES_QUERY = defineQuery(`
  *[_type == "course" && defined(slug.current)] | order(title asc) {
    _id, title, "slug": slug.current, summary, coverImage, level, price,
    "popular": coalesce(popular, false),
    "studentCount": coalesce(studentCount, 0),
    "moduleCount": count(coalesce(modules, [])),
    "durationSeconds": coalesce(math::sum(modules[].lessons[]->durationSeconds), 0),
    "instructor": instructor->{_id, name, "slug": slug.current, photo},
    "category": category->{_id, title, "slug": slug.current}
  }
`);

export const COURSE_QUERY = defineQuery(`
  *[_type == "course" && slug.current == $slug][0] {
    _id, title, "slug": slug.current, summary, coverImage, level, price,
    "popular": coalesce(popular, false),
    "studentCount": coalesce(studentCount, 0),
    "learningOutcomes": coalesce(learningOutcomes[]{_key, icon, title, description}, []),
    "instructor": instructor->{_id, name, "slug": slug.current, photo, expertise, bio},
    "category": category->{_id, title, "slug": slug.current, description},
    "modules": coalesce(modules[]{
      _key, title, summary,
      "lessons": coalesce(lessons[]->{
        _id, title, "slug": slug.current, durationSeconds, "freePreview": coalesce(freePreview, false)
      }, [])
    }, [])
  }
`);

export const LESSON_QUERY = defineQuery(`
  *[_type == "lesson" && slug.current == $slug][0] {
    _id, title, "slug": slug.current, videoUrl, poster, durationSeconds,
    "freePreview": coalesce(freePreview, false),
    "studentCount": coalesce(studentCount, 0),
    "notes": coalesce(notes, []),
    "keyPoints": coalesce(keyPoints, []),
    proTip,
    "resources": coalesce(resources[]{_key, type, title, description, url}, []),
    "courses": *[_type == "course" && references(^._id) && ^._id in modules[].lessons[]._ref && defined(slug.current)]
      | order(title asc) {
      _id, title, "slug": slug.current,
      "instructor": instructor->{_id, name, "slug": slug.current, photo},
      "modules": coalesce(modules[]{
        _key, title, "lessonIds": coalesce(lessons[]._ref, [])
      }, [])
    }
  }
`);

export const INSTRUCTOR_QUERY = defineQuery(`
  *[_type == "instructor" && slug.current == $slug][0] {
    _id, name, "slug": slug.current, photo,
    "expertise": coalesce(expertise, []),
    "bio": coalesce(bio, []),
    "courses": *[_type == "course" && instructor._ref == ^._id && defined(slug.current)]
      | order(title asc) {
      _id, title, "slug": slug.current, summary, coverImage, level, price
    }
  }
`);

export const CATEGORIES_QUERY = defineQuery(`
  *[_type == "category" && defined(slug.current)] | order(title asc) {
    _id, title, "slug": slug.current, description
  }
`);
