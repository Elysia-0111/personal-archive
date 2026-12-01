import React, { useEffect, useRef, useState } from 'react';
import { SectionHeading } from './Layout.jsx';

const upstream = 'https://github.com/PKUFlyingPig/cs-self-learning';

function normalizeSearch(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s.\-_:：·/]+/g, '');
}

function CourseSearch({ topics }) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [ready, setReady] = useState(false);
  const searchInput = useRef(null);
  const topicSelect = useRef(null);

  useEffect(() => {
    function restoreFilters() {
      setQuery(searchInput.current.value);
      setSubject(topicSelect.current.value);
    }
    restoreFilters();
    setReady(true);
    window.addEventListener('pageshow', restoreFilters);
    return () => window.removeEventListener('pageshow', restoreFilters);
  }, []);

  const tokens = query.trim().split(/\s+/).map(normalizeSearch).filter(Boolean);
  const visible = topics
    .filter(topic => !subject || topic.id === subject)
    .map(topic => ({
      ...topic,
      entries: topic.entries.filter(entry => {
        const terms = normalizeSearch(entry.terms);
        return tokens.every(token => terms.includes(token));
      }),
    }))
    .filter(topic => topic.entries.length > 0);
  const count = visible.reduce((total, topic) => total + topic.entries.length, 0);

  function clear() {
    setQuery('');
    setSubject('');
    searchInput.current.focus();
  }

  return (
    <>
      <form className="guide-filters" role="search" hidden={!ready}
        onSubmit={event => event.preventDefault()} onReset={event => { event.preventDefault(); clear(); }}>
        <label>搜索课程
          <input ref={searchInput} type="search" name="q" placeholder="课程名、学校或课程号"
            autoComplete="off" enterKeyHint="search" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <label>课程主题
          <select ref={topicSelect} name="topic" value={subject} onChange={event => setSubject(event.target.value)}>
            <option value="">全部主题</option>
            {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
          </select>
        </label>
        <button type="reset" hidden={!query && !subject}>清除筛选</button>
      </form>
      <p className="guide-count" role="status" aria-live="polite">
        {count ? '共 ' + count + ' 门课程，涵盖 ' + visible.length + ' 个主题。' : '没有找到符合条件的课程。'}
      </p>
      <div className="guide-empty" hidden={count !== 0}>
        <p>可以缩短关键词，或清除筛选查看全部课程。</p>
        <button type="button" onClick={clear}>查看全部课程</button>
      </div>
      {visible.map(topic => (
        <section className="course-group" key={topic.id} id={topic.id} data-guide-topic="" aria-labelledby={'heading-' + topic.id}>
          <h2 id={'heading-' + topic.id}>{topic.title}</h2>
          <ul>
            {topic.entries.map(entry => <li key={entry.slug} data-terms={entry.terms}>
              <a className="course-row" href={'./csdiy/' + entry.slug + '.html'}>{entry.title}</a>
            </li>)}
          </ul>
        </section>
      ))}
    </>
  );
}

export function GuideCatalog({ topics, companions, reviewedOn, revisionUrl }) {
  const [year, month, day] = reviewedOn.split('-').map(Number);
  return (
    <main id="main" className="guide-index">
      <div className="guide-heading">
        <div>
          <span className="eyebrow" lang="en">CS DIY</span>
          <h1>CS 自学指南</h1>
          <p>按主题浏览公开的计算机课程。每门课都有独立页面，可以查看课程介绍、先修要求与学习资料。</p>
          <p className="guide-review-index">课程资源最近逐门核查于 <time dateTime={reviewedOn}>{year} 年 {month} 月 {day} 日</time>。</p>
        </div>
        <div className="guide-actions"><a href="./csdiy/study-plan.html">学习规划</a><a href="#companions">工具与书单</a></div>
      </div>
      <CourseSearch topics={topics} />
      <section id="companions" className="guide-companions" aria-labelledby="companion-title">
        <SectionHeading id="companion-title" title="学习路线、工具与书单" />
        {companions.map(group => (
          <React.Fragment key={group.title}>
            <h3>{group.title}</h3>
            <ul>{group.entries.map(entry => <li key={entry.slug}>
              <a href={'./csdiy/' + entry.slug + '.html'}>{entry.title}</a>
            </li>)}</ul>
          </React.Fragment>
        ))}
      </section>
      <p className="guide-source">课程目录与导读整理自 PKUFlyingPig 和社区贡献者维护的<a href="https://csdiy.wiki/">《CS 自学指南》</a>。指南文字采用 <a href="./csdiy/LICENSE.txt">MIT 许可</a>，教材、讲义与视频的权利归原作者。<a href={revisionUrl}>查看所据版本</a></p>
    </main>
  );
}

export function GuideArticle({ entry, topic, previous, next, article, outline }) {
  const returnUrl = '../csdiy.html#' + (topic?.id || 'companions');
  return (
    <main id="main" className="guide-detail">
      <p className="guide-back"><a href={returnUrl}>← {topic?.title || '学习路线、工具与书单'}</a></p>
      <div className="guide-heading">
        <span className="eyebrow">CS DIY / {entry.trail}</span>
        <h1>{entry.title}</h1>
        {entry.subtitle && <p>{entry.subtitle}</p>}
        <p className="guide-byline">据 PKUFlyingPig 与社区贡献者的《CS 自学指南》整理。文中的学习体会来自原指南作者。</p>
        {outline.some(heading => heading.id === 'resource-update') &&
          <a className="guide-review-jump" href="#resource-update">查看资源更新</a>}
      </div>
      <div className="guide-columns">
        {/* Only the locally maintained article fragment goes here. */}
        <article className="guide-prose" aria-label={entry.title} dangerouslySetInnerHTML={{ __html: article }} />
        <aside className="guide-outline" aria-label="本页目录">
          <h2>本页目录</h2>
          <ul>
            {outline.map(heading => <li key={heading.id}><a href={'#' + encodeURIComponent(heading.id)}>{heading.title}</a></li>)}
            <li><a href={returnUrl}>{topic ? '返回' + topic.title + '目录' : '返回学习指南目录'}</a></li>
          </ul>
        </aside>
      </div>
      <p className="guide-source">
        <a href={entry.source}>{entry.sourceLabel || '在 CSDIY 阅读原文'}</a>
        {' · '}<a href={upstream}>原项目与贡献者</a>{' · '}<a href="./LICENSE.txt">MIT 许可</a>
      </p>
      {(previous || next) && <div className="guide-neighbors" aria-label="同主题课程">
        {previous && <a href={previous.slug + '.html'}>上一门 · {previous.title}</a>}
        {next && <a href={next.slug + '.html'}>下一门 · {next.title}</a>}
      </div>}
    </main>
  );
}
