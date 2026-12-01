import React from 'react';
import { Layout } from './Layout.jsx';
import { About, Collection, Home } from './PersonalPages.jsx';
import { Curriculum, CurriculumCourse } from './Curriculum.jsx';
import { GuideArticle, GuideCatalog } from './Guide.jsx';

const views = {
  home: { section: 'home', Component: Home },
  curriculum: { section: 'curriculum', Component: Curriculum },
  course: { section: 'curriculum', detail: true, Component: CurriculumCourse },
  guide: { section: 'guide', Component: GuideCatalog },
  article: { section: 'guide', detail: true, Component: GuideArticle },
  collection: { section: 'collection', Component: Collection },
  about: { section: 'about', Component: About },
};

export default function App({ page }) {
  const { section, detail, Component } = views[page.view];
  return <Layout section={section} detail={detail}><Component {...page.props} /></Layout>;
}
