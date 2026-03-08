import { useState } from 'react'
import SetupForm from './components/SetupForm'
import Quiz from './components/Quiz'
import Results from './components/Results'
import LoadingSpinner from './components/LoadingSpinner'

function App() {
  const [view, setView] = useState('setup')
  const [config, setConfig] = useState(null)
  const [questions, setQuestions] = useState([])
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const handleGenerate = async (formData) => {
    setConfig(formData)
    setView('loading')
    setError(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to generate questions')
      }

      const data = await res.json()
      setQuestions(data.questions)
      setView('quiz')
    } catch (err) {
      setError(err.message)
      setView('setup')
    }
  }

  const handleSubmitAnswers = async (answers) => {
    setView('evaluating')
    setError(null)

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questions,
          answers,
          format: config.format
        })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to evaluate answers')
      }

      const data = await res.json()
      setResults(data)
      setView('results')
    } catch (err) {
      setError(err.message)
      setView('quiz')
    }
  }

  const handleRestart = () => {
    setView('setup')
    setConfig(null)
    setQuestions([])
    setResults(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={handleRestart} className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors cursor-pointer">
            InterviewAI
          </button>
          <nav className="text-sm text-gray-500">
            {view === 'quiz' && 'Taking Test'}
            {view === 'results' && 'Results'}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-3xl mx-auto px-6 py-10">
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {view === 'setup' && <SetupForm onSubmit={handleGenerate} />}
        {view === 'loading' && <LoadingSpinner message="Generating your interview questions..." />}
        {view === 'quiz' && <Quiz questions={questions} format={config.format} onSubmit={handleSubmitAnswers} />}
        {view === 'evaluating' && <LoadingSpinner message="Evaluating your answers..." />}
        {view === 'results' && <Results results={results} questions={questions} config={config} onRestart={handleRestart} />}
      </main>
    </div>
  )
}

export default App
