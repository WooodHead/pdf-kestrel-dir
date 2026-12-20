import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { localizePath } from '../lib/i18n-prefix-seo'
import { useStore } from './store'
import { Icon } from './ui'

export function FeedbackPage() {
  const { locale, dict } = useStore()
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setErr('')
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId: crypto.randomUUID(),
        message,
        email,
        locale,
        category: 'other',
        website: '',
      }),
    })
    if (res.ok) {
      setDone(true)
      setMessage('')
    } else {
      setErr('Unable to submit feedback from this environment.')
    }
  }

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <h1>{dict.feedbackTitle}</h1>
        <p>{dict.feedbackSub}</p>
      </div>
      {done ? (
        <p className="pk-status-note" style={{ maxWidth: 520 }}>{dict.feedbackSent}</p>
      ) : (
        <form onSubmit={send} className="pk-form">
          {err && <p className="pk-error-note">{err}</p>}
          <div className="pk-field">
            <label htmlFor="fb-msg">{dict.feedbackMessage}</label>
            <textarea id="fb-msg" required minLength={5} maxLength={2500} className="pk-textarea" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <div className="pk-field">
            <label htmlFor="fb-email">{dict.feedbackEmail}</label>
            <input id="fb-email" type="email" className="pk-input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="pk-btn pk-btn-primary">
            <span>{dict.feedbackSend}</span>
          </button>
        </form>
      )}
    </div>
  )
}

export function StaticPolicyPage({ kind }: { kind: 'about' | 'privacy' | 'terms' | 'refund' }) {
  const { locale, dict } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'

  const content = {
    about: {
      title: zh ? '关于 PDF Kestrel' : 'About PDF Kestrel',
      body: zh
        ? [
            'PDF Kestrel 面向需要批量生成发票、对账单、报表和可填表 PDF 的研发与采购团队，提供公开价目核对、总成本试算与客观对比目录。',
            '本站所有价格估算均来自 2026-12-20 公开核对的厂商页面，欧元计价产品按 1.08 美元估算换算。正式采购与合规判断请以厂商书面报价及团队样张检测结果为准。',
            '厂商支付 $49 认证推广仅用于 48 小时人工审核、认证徽章、永久 dofollow 外链及 30 天明确标注 Sponsored 的推广位，绝不影响成本算式或客观排序。',
          ]
        : [
            'PDF Kestrel is an independent procurement directory for engineering leads, architects, and operations buyers comparing programmatic PDF generation APIs, commercial SDKs, and self-hosted engines.',
            'Every modeled estimate derives from public vendor pricing pages checked on 2026-12-20. Non-USD tiers convert with an explicit 1.08 USD/EUR estimate. Always confirm final pricing on a written vendor quote.',
            'Paid vendor priority reviews ($49 one-time) cover editorial verification and clearly labeled Sponsored placement only — never rankings or TCO math.',
          ],
    },
    privacy: {
      title: zh ? '隐私说明' : 'Privacy Policy',
      body: zh
        ? [
            '本站不收集或存储你的业务 PDF 文档、客户个人信息或发票内容。',
            '使用 Google 登录时仅保存基础邮箱与账户标识，用于校验已购工作簿、云端预算方案及厂商提交记录。',
            '仅在生产域名真人交互后启用匿名访问统计，支持随时通过退出按钮清除登录状态。',
          ]
        : [
            'PDF Kestrel never uploads, processes, or stores your business PDF documents, customer records, or invoice contents.',
            'When you sign in with Google, we retain only your account ID and email to verify Pro Workbook entitlements, saved cloud scenarios, and vendor submissions.',
            'Anonymous traffic analytics activate only after a trusted interaction on the production host.',
          ],
    },
    terms: {
      title: zh ? '使用条款' : 'Terms of Use',
      body: zh
        ? [
            '本站提供的价格比较、工作簿与研究指南仅供采购估算与信息参考，不构成法律、财务、税务或无障碍合规签核意见。',
            '涉及 PDF/A 长期归档或 PDF/UA 无障碍要求的正式业务，须由采购方团队使用专业检测工具自行核验实际生成文件。',
          ]
        : [
            'All directory listings, TCO calculations, spreadsheets, and guides are provided for informational procurement research only and do not constitute legal, tax, financial, or compliance certification advice.',
            'Your QA team must validate real generated sample documents before shipping regulated PDF/A or PDF/UA workflows.',
          ],
    },
    refund: {
      title: zh ? '退款政策' : 'Refund Policy',
      body: zh
        ? [
            '厂商申请 $49 优先审核与推广位如未通过审核，全额原路退回。',
            '购买 $19 Pro 工作簿后若遇文件无法打开或计算错误，请通过反馈页联系我们排查修复或申请退款。',
          ]
        : [
            'Vendor priority review fees ($49 one-time) are refunded in full if your listing is declined during editorial review.',
            'If the $19 Pro Workbook fails to download or contains a calculation defect, contact us through the Feedback page for a fix or refund.',
          ],
    },
  }[kind]

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{content.title}</span>
        </div>
        <h1>{content.title}</h1>
      </div>
      <div className="pk-article">
        <div className="pk-article-section">
          {content.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  )
}

export function NotFoundView() {
  const { locale, dict } = useStore()
  const homeHref = localizePath('/', locale)
  return (
    <div className="pk-wrap" style={{ paddingTop: 56, paddingBottom: 56 }}>
      <div className="pk-empty" style={{ maxWidth: 540, margin: '0 auto' }}>
        <span className="pk-tag pk-tag-accent pk-mono">404</span>
        <h1>{dict.notFoundTitle}</h1>
        <p>{dict.notFoundBody}</p>
        <Link to={homeHref} className="pk-btn pk-btn-primary">
          <Icon name="arrow-left-s-line" size={15} />
          <span>{dict.notFoundBack}</span>
        </Link>
      </div>
    </div>
  )
}
