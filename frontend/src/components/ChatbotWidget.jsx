import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, User, Sparkles, Minimize2 } from 'lucide-react'

const RESPONSES = {
  greetings: [
    "Hello! 👋 I'm your JobPortal AI assistant. I can help you with:\n\n• **Finding jobs** - Tell me what role or skill you're looking for\n• **Application tips** - Get advice on your applications\n• **Interview prep** - Practice mock questions\n• **Account help** - Navigate your dashboard\n\nWhat would you like help with?",
  ],
  jobs: [
    "I can help you find jobs! Here are some tips:\n\n1. Use the **Browse Jobs** page to search by keywords\n2. Filter by **category**, **location**, or **experience level**\n3. Try our **Jobs Near Me** feature for location-based results\n\n💡 Tip: Keep your profile updated so employers can find you too!",
  ],
  apply: [
    "Here's how to apply for a job:\n\n1. Browse jobs and click on one that interests you\n2. Click **Apply Now** on the job detail page\n3. Optionally add a **cover letter** to stand out\n4. Track your application in the **Dashboard**\n\n🎯 Pro tip: Tailor your cover letter for each position!",
  ],
  resume: [
    "Resume tips for better results:\n\n• Keep it **1-2 pages** max\n• Use **action verbs** (Built, Designed, Implemented)\n• Include **quantifiable achievements**\n• Match keywords from the **job description**\n• Upload your resume in the Dashboard → Resume section\n\n📄 Supported formats: PDF, DOC, DOCX (max 10MB)",
  ],
  interview: [
    "Get ready for interviews! Try our **Interview Prep Bot**:\n\n• Practice with **mock questions** across 5 categories\n• Get **AI-powered feedback** on your answers\n• Categories: Frontend, Backend, DSA, System Design, Behavioral\n\n🎤 Go to the Interview Prep page from the navigation menu!",
  ],
  salary: [
    "Salary negotiation tips:\n\n• **Research** market rates for your role and location\n• Know your **minimum acceptable** salary\n• Consider the **full package** (benefits, equity, growth)\n• Let the employer make the **first offer** when possible\n• Be confident and professional\n\n💰 Use sites like Glassdoor, LinkedIn Salary for benchmarks.",
  ],
  account: [
    "Account & dashboard help:\n\n• **Students**: Track applications, update profile, upload resume\n• **Employers**: Post jobs, view applicants, manage listings\n• **Profile**: Keep your info current for better visibility\n\n🔐 Your account is secured with JWT authentication.",
  ],
  default: [
    "I'm not sure I understand that completely. Here's what I can help with:\n\n• Type **'jobs'** to learn about finding opportunities\n• Type **'apply'** for application guidance\n• Type **'resume'** for resume tips\n• Type **'interview'** for interview preparation\n• Type **'salary'** for negotiation advice\n• Type **'account'** for dashboard help\n\nFeel free to ask anything! 😊",
  ],
}

function getResponse(input) {
  const lower = input.toLowerCase()
  if (['hi', 'hello', 'hey', 'help', 'start', 'menu'].some(w => lower.includes(w))) {
    return RESPONSES.greetings[0]
  }
  if (['job', 'find', 'search', 'browse', 'opening', 'vacancy', 'opportunity'].some(w => lower.includes(w))) {
    return RESPONSES.jobs[0]
  }
  if (['apply', 'application', 'submit', 'cover letter'].some(w => lower.includes(w))) {
    return RESPONSES.apply[0]
  }
  if (['resume', 'cv', 'upload', 'document'].some(w => lower.includes(w))) {
    return RESPONSES.resume[0]
  }
  if (['interview', 'mock', 'practice', 'question', 'prep'].some(w => lower.includes(w))) {
    return RESPONSES.interview[0]
  }
  if (['salary', 'pay', 'compensation', 'negotiat', 'package'].some(w => lower.includes(w))) {
    return RESPONSES.salary[0]
  }
  if (['account', 'profile', 'dashboard', 'setting', 'password'].some(w => lower.includes(w))) {
    return RESPONSES.account[0]
  }
  return RESPONSES.default[0]
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hey! 👋 I'm your JobPortal assistant. How can I help you today?", time: new Date() }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const messagesEnd = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus()
    }
  }, [isOpen, isMinimized])

  const handleSend = () => {
    if (!input.trim()) return
    const userMsg = { role: 'user', text: input.trim(), time: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)

    setTimeout(() => {
      const response = getResponse(userMsg.text)
      setMessages(prev => [...prev, { role: 'bot', text: response, time: new Date() }])
      setTyping(false)
    }, 800 + Math.random() * 700)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!isOpen) {
    return (
      <button className="chatbot-fab" onClick={() => setIsOpen(true)} title="AI Assistant">
        <MessageCircle size={24} />
        <span className="chatbot-fab-pulse" />
      </button>
    )
  }

  return (
    <div className={`chatbot-window ${isMinimized ? 'minimized' : ''}`}>
      <div className="chatbot-header" onClick={() => isMinimized && setIsMinimized(false)}>
        <div className="flex gap-12" style={{ alignItems: 'center' }}>
          <div className="chatbot-avatar">
            <Bot size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>JobPortal AI</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--green)' }}>● Online</div>
          </div>
        </div>
        <div className="flex gap-8">
          <button className="chatbot-ctrl" onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized) }}>
            <Minimize2 size={14} />
          </button>
          <button className="chatbot-ctrl" onClick={() => setIsOpen(false)}>
            <X size={14} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot-msg ${msg.role}`}>
                <div className="chatbot-msg-avatar">
                  {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
                </div>
                <div className="chatbot-msg-bubble">
                  <div dangerouslySetInnerHTML={{
                    __html: msg.text
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/\n/g, '<br/>')
                  }} />
                  <div className="chatbot-msg-time">
                    {msg.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="chatbot-msg bot">
                <div className="chatbot-msg-avatar"><Bot size={14} /></div>
                <div className="chatbot-msg-bubble chatbot-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={messagesEnd} />
          </div>

          <div className="chatbot-quick-actions">
            {['Find Jobs', 'Interview Prep', 'Resume Tips', 'Help'].map(action => (
              <button
                key={action}
                className="chatbot-quick-btn"
                onClick={() => {
                  setInput(action)
                  setTimeout(() => {
                    setMessages(prev => [...prev, { role: 'user', text: action, time: new Date() }])
                    setInput('')
                    setTyping(true)
                    setTimeout(() => {
                      const response = getResponse(action)
                      setMessages(prev => [...prev, { role: 'bot', text: response, time: new Date() }])
                      setTyping(false)
                    }, 800)
                  }, 100)
                }}
              >
                <Sparkles size={10} /> {action}
              </button>
            ))}
          </div>

          <div className="chatbot-input-bar">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              disabled={typing}
            />
            <button className="chatbot-send" onClick={handleSend} disabled={!input.trim() || typing}>
              <Send size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
