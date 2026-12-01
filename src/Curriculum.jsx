import React from 'react';
import { SectionHeading } from './Layout.jsx';

export function Curriculum({ groups }) {
  return (
    <main id="main" className="inner">
      <span className="eyebrow" lang="en">STUDY ARCHIVE / COURSES</span>
      <h1>课程目录</h1>
      <div className="jump">
        {groups.map(group => <a key={group.id} href={'#' + group.id}>{group.title}</a>)}
      </div>
      {groups.map(group => (
        <section className="course-group" key={group.id} id={group.id} aria-labelledby={group.id + '-title'}>
          <h2 id={group.id + '-title'}>{group.title}</h2>
          <ul>
            {group.courses.map(course => (
              <li key={course.id} id={course.anchor}>
                <a className="course-row" href={'./courses/' + course.id + '.html'}>{course.title}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

function CourseMaterials({ id, title, english, items, empty }) {
  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} title={title} english={english} />
      {items?.length ? (
        <ul>
          {items.map(item => <li key={item.url || item.title}>{item.url ? <a href={item.url}>{item.title}</a> : item.title}
            {item.description && <p>{item.description}</p>}
          </li>)}
        </ul>
      ) : <p>{empty}</p>}
    </section>
  );
}

export function CurriculumCourse({ group, course }) {
  return (
    <main id="main" className="course-detail">
      <p className="back-track"><a href={'../courses.html#' + group.id}>← {group.title}课程目录</a></p>
      <span className="eyebrow" lang="en">COURSE / {group.english}</span>
      <h1>{course.title}</h1>
      {course.note && <p className="choice-note">{course.note}</p>}
      <section className="course-intro" aria-labelledby="overview">
        <SectionHeading id="overview" title="课程介绍" english="OVERVIEW" />
        {course.overview.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </section>
      <div className="course-materials">
        <CourseMaterials id="references" title="参考资料" english="READING" items={course.references}
          empty="结课后整理本课用到的书籍、视频与文章。" />
        <CourseMaterials id="labs" title="实验" english="LABS" items={course.labs}
          empty="如有配套实验，结课后补充简介和 GitHub 链接。" />
      </div>
    </main>
  );
}
