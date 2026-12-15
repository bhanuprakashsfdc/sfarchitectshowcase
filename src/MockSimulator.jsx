import React, { useState, useEffect, useMemo, useCallback } from 'react'
import defaultInterviewQuestions from './interviewQuestions.js'

const QUESTION_COUNTS = [10, 15, 25]

const FILTER_OPTIONS = [
  { id: 'All', label: 'All Levels' },
  { id: 'Noob', label: 'Noob' },
  { id: 'Intermediate', label: 'Intermediate' },
  { id: 'Advanced', label: 'Advanced' },
  { id: 'Pro', label: 'Pro' },
  { id: 'Unreviewed', label: 'Unreviewed Only (Spaced Repetition)' }
]

const DURATION_OPTIONS = [
  { minutes: 15, label: '15 min' },
  { minutes: 25, label: '25 min' },
  { minutes: 40, label: '40 min' }
]

const BOARD_TIMER_PRESETS = [
  { minutes: 30, label: '30m' },
  { minutes: 45, label: '45m' },
  { minutes: 60, label: '60m' }
]

const getQuestionKey = (item) => {
  const itemLevel = item?.level || 'Pro'
  return `${itemLevel}:${item?.category || 'General'}:${item?.question || ''}`
}

const formatClock = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

const shuffleItems = (items) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export const BoardTimer = () => {
  const [presetMinutes, setPresetMinutes] = useState(45)
  const [secondsLeft, setSecondsLeft] = useState(45 * 60)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!isRunning) return undefined
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setIsRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [isRunning])

  const selectPreset = (mins) => {
    setIsRunning(false)
    setPresetMinutes(mins)
    setSecondsLeft(mins * 60)
  }

  const handleReset = () => {
    setIsRunning(false)
    setSecondsLeft(presetMinutes * 60)
  }

  const isLow = secondsLeft > 0 && secondsLeft <= 300
  const isExpired = secondsLeft === 0

  return (
    <div className="board-timer" role="region" aria-label="CTA Board countdown timer">
      <style>{`
        .board-timer {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.55rem;
          padding: 0.45rem 0.7rem;
          border: 1px solid var(--border, #e6e6ea);
          border-radius: 10px;
          background: var(--surface, #fafafb);
          font-family: var(--font, inherit);
        }
        .board-timer-label {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted, #5e5f6e);
        }
        .board-timer-presets {
          display: inline-flex;
          gap: 0.25rem;
          background: var(--surface-2, #f7f7f8);
          padding: 0.15rem;
          border-radius: 7px;
          border: 1px solid var(--border-soft, #efeff2);
        }
        .board-timer-preset {
          border: none;
          background: transparent;
          color: var(--text-muted, #5e5f6e);
          font-family: var(--mono, monospace);
          font-size: 0.74rem;
          font-weight: 600;
          padding: 0.2rem 0.45rem;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .board-timer-preset.active {
          background: var(--bg, #ffffff);
          color: var(--accent, #6c47ff);
          box-shadow: 0 1px 2px rgba(19, 19, 22, 0.08);
        }
        .board-timer-clock {
          font-family: var(--mono, monospace);
          font-size: 0.96rem;
          font-weight: 700;
          min-width: 56px;
          text-align: center;
          padding: 0.18rem 0.45rem;
          border-radius: 6px;
          background: var(--bg, #ffffff);
          border: 1px solid var(--border, #e6e6ea);
          color: var(--text, #131316);
        }
        .board-timer-clock.is-running {
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
          background: var(--accent-soft, #f1edff);
        }
        .board-timer-clock.is-low {
          border-color: #f59e0b;
          color: #b45309;
          background: #fffbeb;
        }
        .board-timer-clock.is-expired {
          border-color: #ef4444;
          color: #b91c1c;
          background: #fef2f2;
        }
        .board-timer-btn {
          height: 28px;
          padding: 0 0.6rem;
          border-radius: 6px;
          font-family: inherit;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--bg, #ffffff);
          color: var(--text, #131316);
          transition: all 0.15s ease;
        }
        .board-timer-btn:hover:not(:disabled) {
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
        }
        .board-timer-btn.primary {
          background: var(--accent, #6c47ff);
          border-color: var(--accent, #6c47ff);
          color: #ffffff;
        }
        .board-timer-btn.primary:hover:not(:disabled) {
          background: var(--accent-hover, #5a3ad6);
          color: #ffffff;
        }
        .board-timer-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>

      <span className="board-timer-label">CTA Board</span>

      <div className="board-timer-presets" role="group" aria-label="Board timer presets">
        {BOARD_TIMER_PRESETS.map(preset => (
          <button
            key={preset.minutes}
            type="button"
            className={`board-timer-preset ${presetMinutes === preset.minutes ? 'active' : ''}`}
            onClick={() => selectPreset(preset.minutes)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <span
        className={`board-timer-clock ${
          isExpired ? 'is-expired' : isLow ? 'is-low' : isRunning ? 'is-running' : ''
        }`}
        aria-label={`Time remaining ${formatClock(secondsLeft)}`}
      >
        {formatClock(secondsLeft)}
      </span>

      <button
        type="button"
        className="board-timer-btn primary"
        onClick={() => setIsRunning(prev => !prev)}
        disabled={isExpired}
      >
        {isRunning ? 'Pause' : secondsLeft < presetMinutes * 60 && !isExpired ? 'Resume' : 'Start'}
      </button>

      <button
        type="button"
        className="board-timer-btn"
        onClick={handleReset}
      >
        Reset
      </button>
    </div>
  )
}

export const MockSimulator = ({ questions, progress, onClose }) => {
  const sourceQuestions = useMemo(
    () => (Array.isArray(questions) && questions.length > 0 ? questions : defaultInterviewQuestions),
    [questions]
  )

  const reviewedSet = useMemo(
    () => new Set(progress?.state?.interviewDone || []),
    [progress?.state?.interviewDone]
  )

  // Config state
  const [phase, setPhase] = useState('config') // 'config' | 'active' | 'summary'
  const [questionCount, setQuestionCount] = useState(10)
  const [levelFilter, setLevelFilter] = useState('All')
  const [durationMinutes, setDurationMinutes] = useState(15)

  // Active session state
  const [deck, setDeck] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(15 * 60)
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(15 * 60)
  const [timeExpired, setTimeExpired] = useState(false)
  const [results, setResults] = useState({}) // { [qKey]: 'mastered' | 'review' }

  const eligiblePool = useMemo(() => {
    return sourceQuestions.filter(item => {
      const itemLevel = item.level || 'Pro'
      if (levelFilter === 'All') return true
      if (levelFilter === 'Unreviewed') return !reviewedSet.has(getQuestionKey(item))
      return itemLevel === levelFilter
    })
  }, [sourceQuestions, levelFilter, reviewedSet])

  const filterCounts = useMemo(() => {
    const counts = { All: sourceQuestions.length, Noob: 0, Intermediate: 0, Advanced: 0, Pro: 0, Unreviewed: 0 }
    for (const item of sourceQuestions) {
      const lvl = item.level || 'Pro'
      if (counts[lvl] !== undefined) counts[lvl] += 1
      if (!reviewedSet.has(getQuestionKey(item))) counts.Unreviewed += 1
    }
    return counts
  }, [sourceQuestions, reviewedSet])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    if (phase !== 'active') return undefined
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setTimeExpired(true)
          setPhase('summary')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase])

  const startSession = useCallback((customDeck = null) => {
    const chosenDeck = customDeck
      ? [...customDeck]
      : shuffleItems(eligiblePool).slice(0, Math.min(questionCount, eligiblePool.length))

    if (chosenDeck.length === 0) return

    const totalSecs = durationMinutes * 60
    setDeck(chosenDeck)
    setCurrentIndex(0)
    setShowAnswer(false)
    setResults({})
    setTimeExpired(false)
    setTotalDurationSeconds(totalSecs)
    setSecondsLeft(totalSecs)
    setPhase('active')
  }, [eligiblePool, questionCount, durationMinutes])

  const currentItem = deck[currentIndex] || null
  const currentKey = currentItem ? getQuestionKey(currentItem) : ''

  const advanceOrFinish = (nextResults) => {
    if (currentIndex + 1 >= deck.length) {
      setPhase('summary')
    } else {
      setCurrentIndex(prev => prev + 1)
      setShowAnswer(false)
    }
    setResults(nextResults)
  }

  const handleMastered = () => {
    if (!currentItem) return
    const qKey = getQuestionKey(currentItem)
    if (!reviewedSet.has(qKey)) {
      progress?.toggleInterviewDone?.(qKey)
    }
    advanceOrFinish({ ...results, [qKey]: 'mastered' })
  }

  const handleReviewAgain = () => {
    if (!currentItem) return
    const qKey = getQuestionKey(currentItem)
    advanceOrFinish({ ...results, [qKey]: 'review' })
  }

  const masteredCount = useMemo(
    () => Object.values(results).filter(v => v === 'mastered').length,
    [results]
  )
  const reviewAgainCount = useMemo(
    () => Object.values(results).filter(v => v === 'review').length,
    [results]
  )
  const answeredCount = masteredCount + reviewAgainCount
  const scorePercent = deck.length > 0 ? Math.round((masteredCount / deck.length) * 100) : 0
  const elapsedSeconds = Math.max(0, totalDurationSeconds - secondsLeft)

  const reviewAgainItems = useMemo(
    () => deck.filter(item => results[getQuestionKey(item)] === 'review'),
    [deck, results]
  )

  const isTimerWarning = phase === 'active' && secondsLeft <= 120 && secondsLeft > 0

  return (
    <div
      className="mock-sim-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Timed Mock Interview Simulator"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <style>{`
        .mock-sim-backdrop {
          position: fixed;
          inset: 0;
          z-index: 200;
          background: rgba(19, 19, 22, 0.56);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.25rem;
          font-family: var(--font, -apple-system, BlinkMacSystemFont, sans-serif);
        }
        .mock-sim-modal {
          width: 100%;
          max-width: 780px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          background: var(--bg, #ffffff);
          color: var(--text, #131316);
          border: 1px solid var(--border, #e6e6ea);
          border-radius: 16px;
          box-shadow: 0 24px 60px rgba(19, 19, 22, 0.22);
          overflow: hidden;
        }
        .mock-sim-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 1.35rem;
          border-bottom: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
        }
        .mock-sim-title-wrap h2 {
          font-size: 1.08rem;
          font-weight: 700;
          margin: 0.1rem 0 0;
        }
        .mock-sim-close {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--bg, #ffffff);
          color: var(--text-muted, #5e5f6e);
          font-size: 1.15rem;
          line-height: 1;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .mock-sim-close:hover {
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
        }
        .mock-sim-body {
          padding: 1.35rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
        }
        .mock-sim-section-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted, #5e5f6e);
          margin-bottom: 0.5rem;
        }
        .mock-sim-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .mock-sim-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.85rem;
          border-radius: 9px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
          color: var(--text, #131316);
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .mock-sim-pill:hover {
          border-color: var(--accent, #6c47ff);
        }
        .mock-sim-pill.active {
          background: var(--accent-soft, #f1edff);
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
        }
        .mock-sim-pill-count {
          font-family: var(--mono, monospace);
          font-size: 0.74rem;
          opacity: 0.75;
        }
        .mock-sim-info-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding: 0.85rem 1rem;
          border-radius: 10px;
          background: var(--surface-2, #f7f7f8);
          border: 1px solid var(--border-soft, #efeff2);
          font-size: 0.86rem;
          color: var(--text-muted, #5e5f6e);
        }
        .mock-sim-info-bar strong {
          color: var(--text, #131316);
        }
        .mock-sim-status-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding-bottom: 0.85rem;
          border-bottom: 1px solid var(--border-soft, #efeff2);
        }
        .mock-sim-progress-meta {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-wrap: wrap;
        }
        .mock-sim-progress-pill {
          font-family: var(--mono, monospace);
          font-size: 0.78rem;
          font-weight: 600;
          padding: 0.25rem 0.55rem;
          border-radius: 6px;
          background: var(--surface-2, #f7f7f8);
          border: 1px solid var(--border, #e6e6ea);
        }
        .mock-sim-progress-pill.good {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #047857;
        }
        .mock-sim-progress-pill.warn {
          background: #fffbeb;
          border-color: #fde68a;
          color: #b45309;
        }
        .mock-sim-clock {
          font-family: var(--mono, monospace);
          font-size: 0.96rem;
          font-weight: 700;
          padding: 0.3rem 0.65rem;
          border-radius: 8px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
        }
        .mock-sim-clock.warning {
          border-color: #f59e0b;
          background: #fffbeb;
          color: #b45309;
        }
        .mock-sim-progressbar {
          height: 5px;
          width: 100%;
          border-radius: 999px;
          background: var(--surface-2, #f7f7f8);
          overflow: hidden;
        }
        .mock-sim-progressbar > span {
          display: block;
          height: 100%;
          background: var(--accent, #6c47ff);
          transition: width 0.2s ease;
        }
        .mock-sim-card {
          padding: 1.2rem;
          border-radius: 12px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
        }
        .mock-sim-card-badges {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .mock-sim-question {
          font-size: 1.12rem;
          font-weight: 700;
          line-height: 1.45;
          margin: 0;
          color: var(--text, #131316);
        }
        .mock-sim-answer-box {
          padding: 1rem;
          border-radius: 10px;
          background: var(--bg, #ffffff);
          border: 1px solid var(--border, #e6e6ea);
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .mock-sim-answer-box h4 {
          font-size: 0.76rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--accent, #6c47ff);
          margin: 0;
        }
        .mock-sim-answer-box p {
          margin: 0;
          font-size: 0.92rem;
          line-height: 1.65;
          white-space: pre-line;
        }
        .mock-sim-followup {
          padding-top: 0.65rem;
          border-top: 1px dashed var(--border, #e6e6ea);
          font-size: 0.85rem;
          color: var(--text-muted, #5e5f6e);
        }
        .mock-sim-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding: 1rem 1.35rem;
          border-top: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
        }
        .mock-sim-actions-right {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.55rem;
          margin-left: auto;
        }
        .mock-btn {
          height: 36px;
          padding: 0 0.95rem;
          border-radius: 8px;
          font-family: inherit;
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--bg, #ffffff);
          color: var(--text, #131316);
          transition: all 0.15s ease;
        }
        .mock-btn:hover:not(:disabled) {
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
        }
        .mock-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .mock-btn.primary {
          background: var(--accent, #6c47ff);
          border-color: var(--accent, #6c47ff);
          color: #ffffff;
        }
        .mock-btn.primary:hover:not(:disabled) {
          background: var(--accent-hover, #5a3ad6);
          color: #ffffff;
        }
        .mock-btn.success {
          background: #16a34a;
          border-color: #16a34a;
          color: #ffffff;
        }
        .mock-btn.success:hover:not(:disabled) {
          background: #15803d;
          color: #ffffff;
        }
        .mock-btn.amber {
          background: #fffbeb;
          border-color: #f59e0b;
          color: #b45309;
        }
        .mock-btn.amber:hover:not(:disabled) {
          background: #fef3c7;
        }
        .mock-summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 0.75rem;
        }
        .mock-summary-stat {
          padding: 0.9rem;
          border-radius: 10px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
        }
        .mock-summary-stat strong {
          display: block;
          font-size: 1.45rem;
          font-family: var(--mono, monospace);
          line-height: 1.2;
        }
        .mock-summary-stat span {
          font-size: 0.78rem;
          color: var(--text-muted, #5e5f6e);
        }
        .mock-summary-list {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }
        .mock-summary-item {
          padding: 0.75rem 0.9rem;
          border-radius: 9px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--bg, #ffffff);
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .mock-summary-item p {
          margin: 0.25rem 0 0;
          font-size: 0.87rem;
          font-weight: 600;
        }
      `}</style>

      <div className="mock-sim-modal">
        <header className="mock-sim-header">
          <div className="mock-sim-title-wrap">
            <div className="eyebrow">Timed Flashcard Simulator</div>
            <h2>
              {phase === 'config'
                ? 'Configure Mock Interview'
                : phase === 'active'
                  ? 'Live Mock Interview'
                  : 'Mock Interview Summary'}
            </h2>
          </div>
          <button
            type="button"
            className="mock-sim-close"
            onClick={onClose}
            aria-label="Close mock interview simulator"
          >
            ×
          </button>
        </header>

        {phase === 'config' && (
          <>
            <div className="mock-sim-body">
              <div>
                <span className="mock-sim-section-label">1. Question Count</span>
                <div className="mock-sim-pills" role="group" aria-label="Question count">
                  {QUESTION_COUNTS.map(count => (
                    <button
                      key={count}
                      type="button"
                      className={`mock-sim-pill ${questionCount === count ? 'active' : ''}`}
                      onClick={() => setQuestionCount(count)}
                    >
                      {count} Questions
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mock-sim-section-label">2. Question Pool &amp; Level</span>
                <div className="mock-sim-pills" role="group" aria-label="Level or spaced repetition filter">
                  {FILTER_OPTIONS.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`mock-sim-pill ${levelFilter === opt.id ? 'active' : ''}`}
                      onClick={() => setLevelFilter(opt.id)}
                    >
                      <span>{opt.label}</span>
                      <span className="mock-sim-pill-count">{filterCounts[opt.id] ?? 0}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mock-sim-section-label">3. Countdown Timer</span>
                <div className="mock-sim-pills" role="group" aria-label="Countdown timer duration">
                  {DURATION_OPTIONS.map(opt => (
                    <button
                      key={opt.minutes}
                      type="button"
                      className={`mock-sim-pill ${durationMinutes === opt.minutes ? 'active' : ''}`}
                      onClick={() => setDurationMinutes(opt.minutes)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mock-sim-info-bar">
                <span>
                  Matching pool: <strong>{eligiblePool.length}</strong> question{eligiblePool.length !== 1 ? 's' : ''}
                  {eligiblePool.length > 0 && eligiblePool.length < questionCount
                    ? ` (mock will run ${eligiblePool.length} available)`
                    : ''}
                </span>
                <span>
                  <strong>Mastered ✓</strong> marks progress · <strong>Review Again</strong> keeps unreviewed
                </span>
              </div>
            </div>

            <footer className="mock-sim-footer">
              <button type="button" className="mock-btn" onClick={onClose}>
                Cancel
              </button>
              <div className="mock-sim-actions-right">
                <button
                  type="button"
                  className="mock-btn primary"
                  disabled={eligiblePool.length === 0}
                  onClick={() => startSession()}
                >
                  Start Timed Mock ({Math.min(questionCount, eligiblePool.length)} Q · {durationMinutes}m)
                </button>
              </div>
            </footer>
          </>
        )}

        {phase === 'active' && currentItem && (
          <>
            <div className="mock-sim-body">
              <div className="mock-sim-status-strip">
                <div className="mock-sim-progress-meta">
                  <span className="mock-sim-progress-pill">
                    Question {currentIndex + 1} of {deck.length}
                  </span>
                  <span className="mock-sim-progress-pill good">
                    Mastered: {masteredCount}
                  </span>
                  <span className="mock-sim-progress-pill warn">
                    Review Again: {reviewAgainCount}
                  </span>
                </div>
                <span
                  className={`mock-sim-clock ${isTimerWarning ? 'warning' : ''}`}
                  aria-label={`Remaining time ${formatClock(secondsLeft)}`}
                >
                  ⏱ {formatClock(secondsLeft)}
                </span>
              </div>

              <div className="mock-sim-progressbar" aria-hidden="true">
                <span style={{ width: `${Math.round(((currentIndex + 1) / deck.length) * 100)}%` }} />
              </div>

              <article className="mock-sim-card">
                <div className="mock-sim-card-badges">
                  <span
                    className={`interview-level-badge level-${(currentItem.level || 'Pro').toLowerCase()}`}
                  >
                    {currentItem.level || 'Pro'}
                  </span>
                  <span className="interview-category">{currentItem.category}</span>
                  {reviewedSet.has(currentKey) && (
                    <span className="mock-sim-progress-pill good">Previously Reviewed</span>
                  )}
                </div>

                <h3 className="mock-sim-question">{currentItem.question}</h3>

                <div>
                  <button
                    type="button"
                    className="mock-btn"
                    onClick={() => setShowAnswer(prev => !prev)}
                  >
                    {showAnswer ? 'Hide Answer' : 'Show Answer'}
                  </button>
                </div>

                {showAnswer && (
                  <div className="mock-sim-answer-box">
                    <h4>Model Answer</h4>
                    <p>{currentItem.answer || 'Answer to be added.'}</p>
                    {currentItem.followUps && (
                      <div className="mock-sim-followup">
                        <strong>Interview Follow-Up: </strong>
                        {currentItem.followUps}
                      </div>
                    )}
                  </div>
                )}
              </article>
            </div>

            <footer className="mock-sim-footer">
              <button
                type="button"
                className="mock-btn"
                onClick={() => setPhase('summary')}
              >
                End Mock Early
              </button>
              <div className="mock-sim-actions-right">
                <button
                  type="button"
                  className="mock-btn amber"
                  onClick={handleReviewAgain}
                >
                  Review Again
                </button>
                <button
                  type="button"
                  className="mock-btn success"
                  onClick={handleMastered}
                >
                  Mastered ✓
                </button>
              </div>
            </footer>
          </>
        )}

        {phase === 'summary' && (
          <>
            <div className="mock-sim-body">
              {timeExpired && (
                <div className="mock-sim-info-bar" style={{ borderColor: '#f59e0b', background: '#fffbeb', color: '#92400e' }}>
                  <strong>Time expired!</strong>
                  <span>Your countdown reached 00:00. Review your session score below.</span>
                </div>
              )}

              <div className="mock-summary-grid">
                <div className="mock-summary-stat">
                  <strong>{scorePercent}%</strong>
                  <span>Mastery Score ({masteredCount}/{deck.length})</span>
                </div>
                <div className="mock-summary-stat">
                  <strong>{masteredCount}</strong>
                  <span>Mastered ✓</span>
                </div>
                <div className="mock-summary-stat">
                  <strong>{reviewAgainCount}</strong>
                  <span>Review Again</span>
                </div>
                <div className="mock-summary-stat">
                  <strong>{formatClock(elapsedSeconds)}</strong>
                  <span>Time Used ({answeredCount}/{deck.length} graded)</span>
                </div>
              </div>

              <div className="mock-summary-list">
                <span className="mock-sim-section-label">Question Breakdown</span>
                {deck.map((item, idx) => {
                  const qKey = getQuestionKey(item)
                  const status = results[qKey]
                  const isNowReviewed = reviewedSet.has(qKey)
                  return (
                    <div className="mock-summary-item" key={qKey}>
                      <div>
                        <div className="mock-sim-card-badges">
                          <span className={`interview-level-badge level-${(item.level || 'Pro').toLowerCase()}`}>
                            {item.level || 'Pro'}
                          </span>
                          <span className="interview-category">{item.category}</span>
                          <span className="mock-sim-pill-count">#{idx + 1}</span>
                        </div>
                        <p>{item.question}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                        <span
                          className={`mock-sim-progress-pill ${
                            status === 'mastered' ? 'good' : status === 'review' ? 'warn' : ''
                          }`}
                        >
                          {status === 'mastered'
                            ? 'Mastered ✓'
                            : status === 'review'
                              ? 'Review Again'
                              : 'Unanswered'}
                        </span>
                        {!isNowReviewed && (
                          <button
                            type="button"
                            className="mock-btn"
                            style={{ height: '28px', padding: '0 0.55rem', fontSize: '0.75rem' }}
                            onClick={() => progress?.toggleInterviewDone?.(qKey)}
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <footer className="mock-sim-footer">
              <button
                type="button"
                className="mock-btn"
                onClick={() => setPhase('config')}
              >
                New Configuration
              </button>
              <div className="mock-sim-actions-right">
                {reviewAgainItems.length > 0 && (
                  <button
                    type="button"
                    className="mock-btn amber"
                    onClick={() => startSession(reviewAgainItems)}
                  >
                    Retry Review Again ({reviewAgainItems.length})
                  </button>
                )}
                <button
                  type="button"
                  className="mock-btn primary"
                  onClick={onClose}
                >
                  Done
                </button>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

export default MockSimulator
