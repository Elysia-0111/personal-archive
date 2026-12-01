import React from 'react';
import { SectionHeading } from './Layout.jsx';

export function Home({ subjects }) {
  return (
    <main id="main">
      <section className="hero">
        <div>
          <span className="eyebrow">STUDY ARCHIVE / 01</span>
          <h1>计算机与金融<br />学习档案</h1>
          <p>按五个方向浏览我的自学课程与实践环节。每完成一门课，再整理这门课的参考资料与实验链接。</p>
        </div>
        <img src="./folio.svg" alt="" loading="lazy" />
      </section>
      <section>
        <SectionHeading title="课程地图" english="SUBJECT INDEX" />
        <div className="subjects">
          {subjects.map((subject, i) => (
            <a className="subject" key={subject.id} href={'./courses.html#' + subject.id}>
              <small>{String(i + 1).padStart(2, '0')} / {subject.english}</small>
              <h3>{subject.title} <span aria-hidden="true">↗</span></h3>
              <p>{subject.description}</p>
            </a>
          ))}
        </div>
      </section>
      <section className="collection-entry" aria-label="书影音">
        <div>
          <small className="num" lang="en">PERSONAL COLLECTION</small>
          <h2><a href="./entertainment.html">书影音 <span aria-hidden="true">↗</span></a></h2>
        </div>
        <p>电影、电视剧、动漫与书籍</p>
      </section>
    </main>
  );
}

function CollectionItem({ item, position }) {
  const title = item.url ? <a href={item.url} title={item.edition}>{item.title}</a> : item.title;
  return (
    <li>
      <small aria-hidden="true">{String(position).padStart(2, '0')}</small>
      <div>{item.credit ? <><strong>{title}</strong>{' '}<span className="book-credit">{item.credit}</span></> : title}</div>
    </li>
  );
}

export function Collection({ shelves }) {
  return (
    <main id="main" className="inner">
      <span className="eyebrow" lang="en">PERSONAL COLLECTION</span>
      <h1>书影音</h1>
      <p>我的片单与书单。点击带下划线的作品名，可查看对应的豆瓣条目。</p>
      <div className="jump">
        {shelves.map(shelf => <a key={shelf.id} href={'#' + shelf.id}>{shelf.title} · {shelf.items.length}</a>)}
      </div>
      {shelves.map(shelf => (
        <section key={shelf.id} id={shelf.id} className="collection-group" aria-labelledby={shelf.id + '-title'}>
          <SectionHeading id={shelf.id + '-title'} title={shelf.title} english={shelf.english}>
            <span>{shelf.items.length} {shelf.unit}</span>
          </SectionHeading>
          <ol className="collection-list">
            {shelf.items.map((item, i) => <CollectionItem key={item.url || item.title} item={item} position={i + 1} />)}
          </ol>
        </section>
      ))}
    </main>
  );
}

function Experience({ period, title, role, children }) {
  return (
    <article>
      <p className="period">{period}</p>
      <div><h3>{title}</h3><p>{role}</p>{children}</div>
    </article>
  );
}

export function About() {
  return (
    <main id="main" className="inner profile">
      <span className="eyebrow" lang="en">STUDY ARCHIVE / ABOUT</span>
      <h1>郝子鸣</h1>
      <p>本科就读于北京航空航天大学软件学院，目前在新加坡南洋理工大学攻读信号处理与机器学习硕士学位。</p>
      <section aria-labelledby="education">
        <SectionHeading id="education" title="学习经历" english="EDUCATION" />
        <Experience period="2026.01 — 预计 2027.06" title="新加坡南洋理工大学" role="电气与电子工程学院 · 信号处理与机器学习 · 硕士在读" />
        <Experience period="2021.09 — 2025.06" title="北京航空航天大学" role="软件学院 · 软件工程 · 本科" />
      </section>
      <section aria-labelledby="internship">
        <SectionHeading id="internship" title="实习经历" english="INTERNSHIP" />
        <Experience period="2026.06 — 2026.08" title="杭州群核信息技术有限公司" role="Coohom 平台工具组 · 软件开发实习生">
          <h4>多 AI 引擎 3D 模型生成</h4>
          <p>参与支持文本、单图和多视图输入的模型生成系统开发。为混元 3D、Tripo3D、Lux3D 等引擎适配请求参数，通过 RocketMQ 投递任务并更新生成进度。对接素材平台，将生成的模型和预览图关联到入库任务。</p>
          <h4>智能户型搜索 Agent</h4>
          <p>参与开发面向国外户型库的对话式搜索服务。用 LangGraph 将用户追加的条件与历史条件合并，通过 PostgreSQL 保存会话。封装 MCP 搜索工具，转换 30 余个检索字段；当候选户型不足时，按优先级逐步放宽筛选条件。</p>
        </Experience>
      </section>
      <a className="back" href="./index.html">← 返回首页</a>
    </main>
  );
}
