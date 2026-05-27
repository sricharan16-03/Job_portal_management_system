import { useState } from 'react'
import { Bot, Play, Shield, CheckCircle, Loader, Sparkles, Copy, RotateCcw, Download } from 'lucide-react'
import toast from 'react-hot-toast'

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`

async function callGemini(prompt) {
  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  })
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw new Error(errorData?.error?.message || `API Error: ${res.status}`)
  }
  
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

const QUESTION_TYPES = ['Technical', 'Behavioral', 'System Design', 'Problem Solving', 'Culture Fit']
const EXPERIENCE_LEVELS = ['Fresher (0-1 yr)', 'Junior (1-3 yrs)', 'Mid-Level (3-5 yrs)', 'Senior (5+ yrs)', 'Lead / Architect']
const TYPE_COLORS = {
  'Technical': 'var(--neon-blue)',
  'Behavioral': 'var(--neon-purple)',
  'System Design': 'var(--neon-cyan)',
  'Problem Solving': 'var(--yellow)',
  'Culture Fit': 'var(--green)',
}

export default function QuestionGenerator() {
  const [role, setRole] = useState('')
  const [techStack, setTechStack] = useState('')
  const [experience, setExperience] = useState('Junior (1-3 yrs)')
  const [selectedTypes, setSelectedTypes] = useState(['Technical', 'Behavioral'])
  const [count, setCount] = useState(6)
  const [generating, setGenerating] = useState(false)
  const [questions, setQuestions] = useState(null)
  const [copiedIdx, setCopiedIdx] = useState(null)

  const toggleType = (t) => {
    setSelectedTypes(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    )
  }

  const handleGenerate = async () => {
    if (!role.trim()) { toast.error('Please enter a job role'); return }
    if (selectedTypes.length === 0) { toast.error('Select at least one question type'); return }
    if (!GEMINI_KEY) { toast.error('Missing Gemini API key'); return }

    setGenerating(true)
    setQuestions(null)

    const prompt = `You are an expert technical interviewer. Generate exactly ${count} interview questions for hiring a "${role}"${techStack ? ` with skills in ${techStack}` : ''}.
Experience level: ${experience}.
Question types to include (mix them): ${selectedTypes.join(', ')}.

Return ONLY a valid JSON array. No markdown, no explanation:
[
  {
    "type": "Technical",
    "question": "The full interview question",
    "expectedSignal": "What a strong candidate answer should demonstrate (2-3 sentences)",
    "followUp": "A natural follow-up question"
  }
]`

    try {
      const raw = await callGemini(prompt)
      // Robust JSON extraction in case Gemini wraps it with random text
      const match = raw.match(/\[[\s\S]*\]/)
      if (!match) throw new Error("AI did not return a valid JSON array")
      
      const list = JSON.parse(match[0])
      setQuestions({ role, stack: techStack, experience, list })
      toast.success(`${list.length} questions generated!`)
    } catch (e) {
      console.error("Gemini Error:", e)
      toast.error(`Failed to generate: ${e.message}`)
    } finally {
      setGenerating(false)
    }
  }

  const copyQuestion = (q, idx) => {
    navigator.clipboard.writeText(q.question)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
    toast.success('Copied!')
  }

  const downloadAll = () => {
    if (!questions) return
    const lines = [
      `INTERVIEW QUESTION SHEET`,
      `Role: ${questions.role}${questions.stack ? ` | Stack: ${questions.stack}` : ''} | Experience: ${questions.experience}`,
      `Generated: ${new Date().toLocaleString()}`,
      '='.repeat(60),
      ...questions.list.map((q, i) => [
        `\nQ${i + 1} [${q.type}]`,
        `Question: ${q.question}`,
        `Expected Signal: ${q.expectedSignal}`,
        `Follow-up: ${q.followUp}`,
      ].join('\n'))
    ].join('\n')

    const blob = new Blob([lines], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Interview_Questions_${questions.role.replace(/\s+/g, '_')}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Downloaded!')
  }

  return (
    <div className="container" style={{ marginTop: 48, marginBottom: 64, maxWidth: 860 }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div className="section-eyebrow" style={{ margin: '0 auto 16px', width: 'fit-content' }}>
          <Sparkles size={14} /> Gemini AI Powered
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 12 }}>
          AI Interview Question Generator
        </h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: '1rem', maxWidth: 560, margin: '0 auto' }}>
          Generate targeted technical and behavioral questions tailored to the exact role and stack you're hiring for.
        </p>
      </div>

      {/* Config Card */}
      <div className="card" style={{ padding: 36, marginBottom: 32 }}>

        {/* Role + Stack */}
        <div className="grid-2" style={{ gap: 16, marginBottom: 20 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Target Job Role *</label>
            <input className="form-control" placeholder="e.g. Senior React Developer"
              value={role} onChange={e => setRole(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Tech Stack / Skills (optional)</label>
            <input className="form-control" placeholder="e.g. React, Node.js, AWS"
              value={techStack} onChange={e => setTechStack(e.target.value)} />
          </div>
        </div>

        {/* Experience Level */}
        <div className="form-group" style={{ marginBottom: 20 }}>
          <label>Experience Level</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {EXPERIENCE_LEVELS.map(lvl => (
              <button key={lvl} onClick={() => setExperience(lvl)}
                className={`btn btn-sm ${experience === lvl ? 'btn-primary' : 'btn-outline'}`}
                style={{ minHeight: 36, fontSize: '0.82rem' }}>
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Question Types */}
        <div className="form-group" style={{ marginBottom: 20 }}>
          <label>Question Types <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(select all that apply)</span></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {QUESTION_TYPES.map(t => (
              <button key={t} onClick={() => toggleType(t)}
                style={{
                  minHeight: 36, padding: '0 14px', fontSize: '0.82rem', borderRadius: 99,
                  background: selectedTypes.includes(t) ? `${TYPE_COLORS[t]}22` : 'transparent',
                  border: `1px solid ${selectedTypes.includes(t) ? TYPE_COLORS[t] : 'var(--surface-line-strong)'}`,
                  color: selectedTypes.includes(t) ? TYPE_COLORS[t] : 'var(--ink-soft)',
                  cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 600,
                  transition: 'all 0.2s',
                }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Count + Generate */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0, minWidth: 160 }}>
            <label>Number of Questions</label>
            <select className="form-control" value={count} onChange={e => setCount(+e.target.value)}>
              {[4, 6, 8, 10, 12].map(n => <option key={n} value={n}>{n} Questions</option>)}
            </select>
          </div>
          <button className="btn btn-primary" style={{ flex: 1, minHeight: 48, fontSize: '1rem' }}
            onClick={handleGenerate} disabled={generating}>
            {generating
              ? <><Loader size={16} className="spin-anim" /> Gemini is generating...</>
              : <><Play size={16} /> Generate Questions</>}
          </button>
        </div>
      </div>

      {/* Results */}
      {questions && (
        <div className="fade-in">
          {/* Result Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle size={22} style={{ color: 'var(--green)' }} /> Interview Script Ready
              </h2>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', margin: 0 }}>
                {questions.role}{questions.stack && ` · ${questions.stack}`} · {questions.experience}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline btn-sm" onClick={() => { setQuestions(null); handleGenerate() }}
                title="Regenerate">
                <RotateCcw size={14} /> Regenerate
              </button>
              <button className="btn btn-outline btn-sm" onClick={downloadAll}>
                <Download size={14} /> Download
              </button>
            </div>
          </div>

          {/* Question Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {questions.list.map((q, idx) => (
              <div key={idx} style={{
                padding: 24, background: 'var(--surface)', borderRadius: 'var(--radius-md)',
                border: `1px solid var(--surface-line)`,
                borderLeft: `4px solid ${TYPE_COLORS[q.type] || 'var(--neon-blue)'}`,
                backdropFilter: 'var(--blur)', transition: 'all var(--spring)',
              }}>
                {/* Type badge + Copy */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{
                    fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase',
                    letterSpacing: '0.08em', color: TYPE_COLORS[q.type] || 'var(--neon-blue)',
                  }}>
                    Q{idx + 1} · {q.type}
                  </span>
                  <button onClick={() => copyQuestion(q, idx)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer',
                      color: copiedIdx === idx ? 'var(--green)' : 'var(--ink-muted)',
                      display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', padding: 4 }}>
                    <Copy size={13} />
                    {copiedIdx === idx ? 'Copied!' : 'Copy'}
                  </button>
                </div>

                {/* Question */}
                <div style={{ fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.5,
                  color: 'var(--ink)', marginBottom: 16 }}>
                  "{q.question}"
                </div>

                {/* Expected Signal */}
                <div style={{ padding: '12px 16px', background: 'rgba(16,185,129,0.06)',
                  border: '1px solid rgba(16,185,129,0.18)', borderRadius: 10, marginBottom: 10 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--green)',
                    marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Shield size={12} /> EXPECTED SIGNAL
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--ink-soft)' }}>{q.expectedSignal}</div>
                </div>

                {/* Follow-up */}
                <div style={{ padding: '10px 14px', background: 'rgba(139,92,246,0.06)',
                  border: '1px solid rgba(139,92,246,0.2)', borderRadius: 10 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--neon-purple)',
                    marginBottom: 4 }}>↩ FOLLOW-UP</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink-soft)' }}>{q.followUp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
