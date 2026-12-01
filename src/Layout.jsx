import React from 'react';

const navigation = [
  ['home', 'index.html', '首页'],
  ['curriculum', 'courses.html', '课程'],
  ['guide', 'csdiy.html', 'CS 自学指南'],
  ['collection', 'entertainment.html', '书影音'],
  ['about', 'about.html', '关于'],
];

export function Layout({ section, detail, children }) {
  const prefix = detail ? '../' : './';
  const collection = section === 'collection';
  return (
    <>
      <a className="skip" href="#main">跳至正文</a>
      <div className="wrap">
        <header>
          <a className="brand" href={prefix + 'index.html'}>
            <span className="mark" aria-hidden="true">/</span>郝子鸣的学习档案
          </a>
          <nav aria-label="主导航">
            {navigation.map(([key, file, label]) => (
              <a key={key} href={prefix + file}
                aria-current={section === key ? (detail ? 'location' : 'page') : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </header>
        {children}
        <footer>
          {collection ? '郝子鸣 · 个人收藏' : '郝子鸣 · 个人学习记录'}
          <span lang="en">{collection ? 'PERSONAL COLLECTION' : 'STUDY ARCHIVE'}</span>
        </footer>
      </div>
    </>
  );
}

export function SectionHeading({ id, title, english, children }) {
  return (
    <div className="section-head">
      <h2 id={id}>{title}</h2>
      {english && <small lang="en">{english}</small>}
      {children}
    </div>
  );
}
