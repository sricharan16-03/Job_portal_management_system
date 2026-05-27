import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Bot, Send, RotateCcw, CheckCircle, XCircle, Sparkles, ChevronRight, Award, Target, Clock } from 'lucide-react'

const CATEGORIES = {
  'Frontend Development': [
    { q: "What is the Virtual DOM in React and how does it improve performance?", hint: "Think about diffing algorithm, reconciliation, and batch updates." },
    { q: "Explain the difference between CSS Grid and Flexbox. When would you use each?", hint: "Grid is 2D layout, Flexbox is 1D. Consider complex layouts vs alignment." },
    { q: "What are React hooks? Explain useState and useEffect with examples.", hint: "Hooks let you use state and lifecycle in functional components." },
    { q: "How do you optimize a React application's performance?", hint: "React.memo, useMemo, useCallback, code splitting, lazy loading." },
    { q: "What is CORS and how do you handle it in web applications?", hint: "Cross-Origin Resource Sharing - server-side headers, proxy configuration." },
    { q: "Explain event delegation in JavaScript. Why is it useful?", hint: "Attach a single event listener to a parent instead of each child." },
    { q: "What are Web Vitals (LCP, FID, CLS)? How do you measure them?", hint: "Core Web Vitals are Google's performance metrics for user experience." },
    { q: "Describe the JavaScript event loop and microtask queue.", hint: "Call stack, callback queue, microtask queue (Promises), event loop cycle." },
  ],
  'Backend Development': [
    { q: "What is the difference between SQL and NoSQL databases?", hint: "Structured vs unstructured, ACID vs BASE, scalability patterns." },
    { q: "Explain RESTful API design principles and best practices.", hint: "Stateless, resource-based URLs, HTTP methods, status codes, versioning." },
    { q: "What is dependency injection and why is it important?", hint: "IoC principle - objects receive dependencies rather than creating them." },
    { q: "How does JWT authentication work? What are its pros and cons?", hint: "Token-based: header.payload.signature, stateless, but can't be revoked easily." },
    { q: "What is database indexing and how does it improve query performance?", hint: "B-tree/hash indexes, trade-off between read speed and write overhead." },
    { q: "Explain the MVC architecture pattern with a real-world example.", hint: "Model (data), View (UI), Controller (logic) - separation of concerns." },
    { q: "What are microservices? Compare with monolithic architecture.", hint: "Independent services, API communication, deployment flexibility vs complexity." },
    { q: "How do you handle database transactions and ensure data consistency?", hint: "ACID properties, isolation levels, rollback, distributed transactions." },
  ],
  'Data Structures & Algorithms': [
    { q: "What is the difference between a stack and a queue? Give real-world examples.", hint: "LIFO vs FIFO. Stack: undo/redo. Queue: task scheduling, BFS." },
    { q: "Explain time complexity. What does O(n log n) mean?", hint: "Big-O notation measures growth rate. O(n log n) = merge sort efficiency." },
    { q: "How does a hash map work internally?", hint: "Hash function, buckets/array, collision resolution (chaining/open addressing)." },
    { q: "What is the difference between BFS and DFS? When to use each?", hint: "BFS: level-order, shortest path. DFS: deep exploration, backtracking." },
    { q: "Explain dynamic programming with a simple example.", hint: "Break problems into subproblems, memoize/tabulate. Example: Fibonacci." },
    { q: "What are balanced binary search trees and why are they important?", hint: "AVL, Red-Black trees - O(log n) operations, prevent worst-case O(n)." },
  ],
  'System Design': [
    { q: "How would you design a URL shortening service like bit.ly?", hint: "Base62 encoding, key generation, database choice, caching, analytics." },
    { q: "Design a real-time chat application. What technologies would you use?", hint: "WebSockets, message queues, database for persistence, load balancing." },
    { q: "How would you design a job portal system?", hint: "User roles, search/filtering, application tracking, notifications." },
    { q: "Explain horizontal vs vertical scaling. When to use each?", hint: "Adding machines vs upgrading machine. Load balancers, data partitioning." },
    { q: "How would you design a rate limiter?", hint: "Token bucket, sliding window, fixed window algorithms. Redis for distributed." },
  ],
  'Behavioral': [
    { q: "Tell me about a challenging project you worked on. How did you overcome obstacles?", hint: "Use STAR method: Situation, Task, Action, Result." },
    { q: "Describe a time when you had a conflict with a team member. How did you resolve it?", hint: "Focus on communication, empathy, finding common ground." },
    { q: "What is your greatest strength and how has it helped you professionally?", hint: "Be specific, provide examples, tie to the role you're applying for." },
    { q: "Where do you see yourself in 5 years?", hint: "Show ambition but be realistic. Align with company growth opportunities." },
    { q: "Why should we hire you over other candidates?", hint: "Unique skills, relevant experience, cultural fit, passion for the role." },
    { q: "Describe a time you failed. What did you learn from it?", hint: "Be honest, show growth mindset, explain what you changed." },
  ],
}

const FEEDBACK_TEMPLATES = {
  excellent: [
    "Excellent answer! You demonstrated strong understanding of the concept.",
    "Great response! Your explanation was clear and well-structured.",
    "Outstanding! You covered all the key points effectively.",
  ],
  good: [
    "Good answer! Consider adding more specific examples to strengthen your response.",
    "Nice response! You could improve by mentioning edge cases or trade-offs.",
    "Solid answer! Try to structure it more with the STAR method for behavioral questions.",
  ],
  needsWork: [
    "Your answer has the right direction, but needs more depth. Review the hint for key points to cover.",
    "Decent start! Focus on being more specific and providing concrete examples.",
    "You're on the right track. Try to organize your thoughts better and cover the core concepts.",
  ],
}

function getAIFeedback(answer) {
  const len = answer.trim().length
  if (len > 200) {
    const idx = Math.floor(Math.random() * FEEDBACK_TEMPLATES.excellent.length)
    return { rating: 'Excellent', score: 85 + Math.floor(Math.random() * 15), feedback: FEEDBACK_TEMPLATES.excellent[idx] }
  } else if (len > 80) {
    const idx = Math.floor(Math.random() * FEEDBACK_TEMPLATES.good.length)
    return { rating: 'Good', score: 60 + Math.floor(Math.random() * 25), feedback: FEEDBACK_TEMPLATES.good[idx] }
  } else {
    const idx = Math.floor(Math.random() * FEEDBACK_TEMPLATES.needsWork.length)
    return { rating: 'Needs Improvement', score: 30 + Math.floor(Math.random() * 30), feedback: FEEDBACK_TEMPLATES.needsWork[idx] }
  }
}

export default function InterviewBot() {
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [answer, setAnswer] = useState('')
  const [results, setResults] = useState([])
  const [showHint, setShowHint] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [sessionComplete, setSessionComplete] = useState(false)
  const [timer, setTimer] = useState(0)
  const [timerActive, setTimerActive] = useState(false)
  const answerRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [timerActive])

  const startSession = (category) => {
    setSelectedCategory(category)
    setCurrentQ(0)
    setResults([])
    setSessionComplete(false)
    setTimer(0)
    setTimerActive(true)
    setShowHint(false)
    setAnswer('')
  }

  const questions = selectedCategory ? CATEGORIES[selectedCategory] : []

  const handleSubmit = () => {
    if (!answer.trim()) return
    setIsThinking(true)

    setTimeout(() => {
      const feedback = getAIFeedback(answer)
      setResults(prev => [...prev, { question: questions[currentQ].q, answer, ...feedback }])
      setAnswer('')
      setShowHint(false)
      setIsThinking(false)

      if (currentQ + 1 >= questions.length) {
        setSessionComplete(true)
        setTimerActive(false)
      } else {
        setCurrentQ(prev => prev + 1)
      }
    }, 1200 + Math.random() * 800)
  }

  const resetSession = () => {
    setSelectedCategory(null)
    setCurrentQ(0)
    setResults([])
    setSessionComplete(false)
    setTimer(0)
    setTimerActive(false)
    setAnswer('')
    setShowHint(false)
  }

  const avgScore = results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0
  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (!selectedCategory) {
    return (
      <div className="interview-bot-page">
        <div className="container">
          <div className="ib-hero">
            <div className="section-eyebrow" style={{ marginBottom: 12 }}>
              <Sparkles size={14} /> AI Interview Coach
            </div>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: 16 }}>
              Interview <em style={{ color: 'var(--neon-purple)', fontStyle: 'normal' }}>Preparation</em> Bot
            </h1>
            <p className="hero-sub" style={{ margin: '0 0 48px' }}>
              Practice mock interview questions with AI-powered feedback. Choose a category to begin your session.
            </p>
          </div>

          <div className="grid-3" style={{ maxWidth: 900, margin: '0 auto' }}>
            {Object.entries(CATEGORIES).map(([cat, qs]) => (
              <div key={cat} className="ib-category-card" onClick={() => startSession(cat)}>
                <div className="ib-category-icon">
                  <Target size={24} />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{cat}</h3>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.85rem', marginBottom: 16 }}>
                  {qs.length} questions
                </p>
                <div className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                  Start Session <ChevronRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (sessionComplete) {
    return (
      <div className="interview-bot-page">
        <div className="container" style={{ maxWidth: 800 }}>
          <div className="ib-results-card">
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <Award size={48} style={{ color: avgScore >= 70 ? 'var(--green)' : 'var(--yellow)', marginBottom: 16 }} />
              <h2 style={{ marginBottom: 8 }}>Session Complete!</h2>
              <p style={{ color: 'var(--ink-soft)' }}>
                {selectedCategory} • {questions.length} questions • {formatTime(timer)}
              </p>
            </div>

            <div className="grid-3 mb-32">
              <div className="stat-card" style={{ borderColor: avgScore >= 70 ? 'var(--green)' : 'var(--yellow)', textAlign: 'center' }}>
                <div className="stat-card-num" style={{ color: avgScore >= 70 ? 'var(--green)' : 'var(--yellow)' }}>{avgScore}%</div>
                <div className="stat-card-label">Avg Score</div>
              </div>
              <div className="stat-card" style={{ borderColor: 'var(--blue)', textAlign: 'center' }}>
                <div className="stat-card-num" style={{ color: 'var(--blue)' }}>{results.filter(r => r.score >= 70).length}</div>
                <div className="stat-card-label">Strong Answers</div>
              </div>
              <div className="stat-card" style={{ borderColor: 'var(--purple)', textAlign: 'center' }}>
                <div className="stat-card-num" style={{ color: 'var(--purple)' }}>{formatTime(timer)}</div>
                <div className="stat-card-label">Total Time</div>
              </div>
            </div>

            <h3 style={{ marginBottom: 24, color: 'var(--yellow)' }}>Question-by-Question Review</h3>
            {results.map((r, i) => (
              <div key={i} className="ib-result-item">
                <div className="ib-result-q">
                  <span className="ib-result-num">Q{i + 1}</span>
                  <span>{r.question}</span>
                </div>
                <div className="ib-result-answer">
                  <strong style={{ color: 'var(--ink-soft)', fontSize: '0.8rem' }}>Your Answer:</strong>
                  <p style={{ color: 'var(--ink)', marginTop: 4 }}>{r.answer}</p>
                </div>
                <div className="ib-result-feedback">
                  <div className="flex gap-12" style={{ alignItems: 'center', marginBottom: 8 }}>
                    {r.score >= 70 ? <CheckCircle size={16} style={{ color: 'var(--green)' }} /> : <XCircle size={16} style={{ color: 'var(--yellow)' }} />}
                    <span className={`badge ${r.score >= 70 ? 'badge-green' : r.score >= 50 ? 'badge-yellow' : 'badge-pink'}`}>
                      {r.rating} — {r.score}%
                    </span>
                  </div>
                  <p style={{ color: 'var(--ink-soft)', fontSize: '0.9rem' }}>{r.feedback}</p>
                </div>
              </div>
            ))}

            <div className="flex gap-16" style={{ justifyContent: 'center', marginTop: 32 }}>
              <button className="btn btn-primary" onClick={() => startSession(selectedCategory)}>
                <RotateCcw size={16} /> Retry Category
              </button>
              <button className="btn btn-outline" onClick={resetSession}>
                Choose Another Category
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const progress = ((currentQ) / questions.length) * 100

  return (
    <div className="interview-bot-page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="ib-session-header">
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <div>
              <span className="badge badge-blue" style={{ marginBottom: 8, display: 'inline-flex' }}>{selectedCategory}</span>
              <div style={{ color: 'var(--ink-soft)', fontSize: '0.85rem' }}>
                Question {currentQ + 1} of {questions.length}
              </div>
            </div>
            <div className="flex gap-16" style={{ alignItems: 'center' }}>
              <div className="ib-timer">
                <Clock size={14} /> {formatTime(timer)}
              </div>
              <button className="btn btn-outline btn-sm" onClick={resetSession}>
                <XCircle size={14} /> End
              </button>
            </div>
          </div>
          <div className="ib-progress-bar">
            <div className="ib-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="ib-question-card">
          <div className="ib-bot-avatar">
            <Bot size={24} />
          </div>
          <div className="ib-question-text">
            <h3 style={{ marginBottom: 16, lineHeight: 1.4 }}>{questions[currentQ].q}</h3>
            {!showHint ? (
              <button className="btn btn-outline btn-sm" onClick={() => setShowHint(true)}>
                <Sparkles size={12} /> Show Hint
              </button>
            ) : (
              <div className="ib-hint">
                <Sparkles size={14} style={{ flexShrink: 0, color: 'var(--yellow)' }} />
                <span>{questions[currentQ].hint}</span>
              </div>
            )}
          </div>
        </div>

        <div className="ib-answer-area">
          <textarea
            ref={answerRef}
            className="form-control"
            rows={6}
            placeholder="Type your answer here... Be as detailed as possible for better feedback."
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            disabled={isThinking}
            style={{ resize: 'vertical', fontSize: '1rem' }}
          />
          <div className="flex-between" style={{ marginTop: 12 }}>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
              {answer.length} characters {answer.length < 80 && answer.length > 0 ? '(try for 80+ chars)' : ''}
            </span>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={!answer.trim() || isThinking}
            >
              {isThinking ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Send size={16} /> Submit Answer
                </>
              )}
            </button>
          </div>
        </div>

        {results.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <h4 style={{ color: 'var(--ink-soft)', marginBottom: 16 }}>Previous Answers</h4>
            {results.slice().reverse().map((r, i) => (
              <div key={i} className="ib-prev-result">
                <div className="flex-between">
                  <span style={{ fontSize: '0.85rem', color: 'var(--ink-soft)' }}>Q{results.length - i}</span>
                  <span className={`badge ${r.score >= 70 ? 'badge-green' : r.score >= 50 ? 'badge-yellow' : 'badge-pink'}`}>
                    {r.score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
