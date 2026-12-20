import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { guideMetas, loadGuide, type GuideDoc, type GuideMeta } from '../data/questions'
import { localizePath } from '../lib/i18n-prefix-seo'
import { bilingualHref } from '../lib/pages'
import { useStore } from './store'
import { Icon } from './ui'

export function GuidesIndex() {
  const { locale, dict } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navGuides}</span>
        </div>
        <h1>{dict.guidesTitle}</h1>
        <p>{dict.guidesSub}</p>
        <p className="pk-rail-sub">{dict.bilingualNote}</p>
      </div>

      <div className="pk-grid-2">
        {guideMetas.map((g) => (
          <a key={g.id} href={bilingualHref(`/guides/${g.slug}`, locale)} className="pk-tile">
            <h3>{zh ? g.titleZh : g.titleEn}</h3>
            <p>{zh ? g.summaryZh : g.summaryEn}</p>
            <div className="pk-tile-foot">
              <span className="pk-mono">{g.readMins} min · {g.updated}</span>
              <Icon name="arrow-right-line" size={14} />
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export function GuideReader({ meta, initialDoc = null }: { meta: GuideMeta; initialDoc?: GuideDoc | null }) {
  const { locale, dict } = useStore()
  const isZh = locale === 'zh' || locale === 'zh-tw'
  const lang: 'en' | 'zh' = isZh ? 'zh' : 'en'
  const [doc, setDoc] = useState<GuideDoc | null>(initialDoc)

  useEffect(() => {
    if (initialDoc && initialDoc.id === meta.id) {
      setDoc(initialDoc)
    }
    let alive = true
    loadGuide(meta.id, lang).then((res) => {
      if (alive) setDoc(res)
    })
    return () => {
      alive = false
    }
  }, [meta.id, lang, initialDoc])

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <a href={bilingualHref('/guides', locale)}>{dict.navGuides}</a>
          <span>/</span>
          <span>{meta.slug}</span>
        </div>
        <h1>{doc?.title ?? (isZh ? meta.titleZh : meta.titleEn)}</h1>
        <p>{doc?.subtitle ?? (isZh ? meta.summaryZh : meta.summaryEn)}</p>
        <div className="pk-row-actions">
          <span className="pk-tag pk-mono">{meta.readMins} min</span>
          <span className="pk-tag pk-mono">{meta.updated}</span>
          <a href={isZh ? `/guides/${meta.slug}` : `/zh/guides/${meta.slug}`} className="pk-btn pk-btn-ghost">
            {isZh ? 'Read in English' : '阅读中文版'}
          </a>
        </div>
      </div>

      {!doc ? (
        <p className="pk-rail-sub">{dict.loading}</p>
      ) : (
        <article className="pk-article">
          {doc.sections.map((sec, idx) => (
            <section key={idx} className="pk-article-section">
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {sec.table && (
                <div className="pk-proof-stage">
                  <div className="pk-table-scroll">
                    <table className="pk-rate-table">
                      <thead>
                        <tr>
                          {sec.table.headers.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td key={ci}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {sec.caseBox && (
                <div className="pk-case-box">
                  <h3>{sec.caseBox.title}</h3>
                  <ul>
                    {sec.caseBox.points.map((pt, pi) => (
                      <li key={pi}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}

          <section className="pk-article-section">
            <h2>{dict.homeFaqTitle}</h2>
            <div className="pk-faq-list">
              {doc.faqs.map((f, i) => (
                <details key={i} className="pk-faq-item" open={i === 0}>
                  <summary>
                    <span>{f.q}</span>
                    <Icon name="arrow-down-s-line" size={16} />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="pk-sources">
            <h2>{isZh ? '官方参考来源' : 'Official Sources'}</h2>
            <ul>
              {doc.sources.map((s, i) => (
                <li key={i}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>
      )}
    </div>
  )
}
