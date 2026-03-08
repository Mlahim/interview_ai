import { useState } from 'react'

function Results({ results, questions, config, onRestart }) {
    const [expandedId, setExpandedId] = useState(null)
    const { evaluation, format } = results

    let totalScore, maxScore, percentage
    if (format === 'mcq') {
        const correct = evaluation.filter(e => e.isCorrect).length
        totalScore = correct
        maxScore = evaluation.length
        percentage = Math.round((correct / evaluation.length) * 100)
    } else {
        totalScore = evaluation.reduce((sum, e) => sum + e.score, 0)
        maxScore = evaluation.reduce((sum, e) => sum + e.maxScore, 0)
        percentage = Math.round((totalScore / maxScore) * 100)
    }

    const getGrade = (pct) => {
        if (pct >= 90) return { label: 'Excellent', color: 'text-green-700', bg: 'bg-green-50' }
        if (pct >= 70) return { label: 'Good', color: 'text-blue-700', bg: 'bg-blue-50' }
        if (pct >= 50) return { label: 'Average', color: 'text-yellow-700', bg: 'bg-yellow-50' }
        return { label: 'Needs Improvement', color: 'text-red-700', bg: 'bg-red-50' }
    }

    const grade = getGrade(percentage)

    const radius = 45
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (percentage / 100) * circumference

    return (
        <div className="animate-fade-in">
            {/* Score Card */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 mb-6 text-center">
                <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                    {/* Score Circle */}
                    <div className="relative">
                        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="8" />
                            <circle
                                cx="50" cy="50" r={radius}
                                fill="none"
                                className="score-circle"
                                stroke="#3b82f6"
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <span className="text-2xl font-bold text-gray-900">{percentage}%</span>
                            <span className="text-xs text-gray-500">{totalScore}/{maxScore}</span>
                        </div>
                    </div>

                    {/* Grade */}
                    <div className="text-center md:text-left">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-2 ${grade.bg} ${grade.color}`}>
                            {grade.label}
                        </span>
                        <p className="text-sm text-gray-500">
                            {config.position} · {config.difficulty}
                        </p>
                        <p className="text-sm text-gray-500">
                            {format === 'mcq'
                                ? `${totalScore} correct out of ${maxScore} questions`
                                : `${totalScore} points out of ${maxScore}`
                            }
                        </p>
                        {format === 'mcq' && (
                            <div className="flex gap-4 mt-2 justify-center md:justify-start">
                                <span className="text-xs text-green-600">{evaluation.filter(e => e.isCorrect).length} correct</span>
                                <span className="text-xs text-red-600">{evaluation.filter(e => !e.isCorrect).length} incorrect</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Breakdown */}
            <div className="mb-6">
                <h3 className="text-base font-semibold text-gray-900 mb-3">Detailed Breakdown</h3>

                <div className="space-y-2">
                    {evaluation.map((item, index) => {
                        const question = questions.find(q => q.id === item.id) || questions[index]
                        const isExpanded = expandedId === item.id
                        const isCorrect = format === 'mcq' ? item.isCorrect : item.score >= 7

                        return (
                            <div key={item.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                <button
                                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                    className="w-full text-left p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
                                >
                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {isCorrect ? '✓' : '✗'}
                                    </span>

                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-gray-900 truncate">
                                            Q{index + 1}. {question?.question}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {format === 'mcq'
                                                ? (isCorrect ? 'Correct' : `Your answer: ${item.userAnswer || 'Not answered'}`)
                                                : `Score: ${item.score}/${item.maxScore}`
                                            }
                                        </p>
                                    </div>

                                    {format === 'descriptive' && (
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${item.score >= 8 ? 'bg-green-100 text-green-700' :
                                                item.score >= 5 ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>
                                            {item.score}/{item.maxScore}
                                        </span>
                                    )}

                                    <span className={`text-gray-400 text-xs transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                                        ▼
                                    </span>
                                </button>

                                {isExpanded && (
                                    <div className="px-4 pb-4 pt-0 border-t border-gray-100 animate-fade-in">
                                        <div className="mt-3 space-y-3 text-sm">
                                            <div>
                                                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Question</p>
                                                <p className="text-gray-700">{question?.question}</p>
                                            </div>

                                            {format === 'mcq' ? (
                                                <>
                                                    <div>
                                                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Your Answer</p>
                                                        <p className={item.isCorrect ? 'text-green-700' : 'text-red-600'}>
                                                            {item.userAnswer ? `${item.userAnswer}) ${question?.options?.[item.userAnswer] || ''}` : 'Not answered'}
                                                        </p>
                                                    </div>

                                                    {!item.isCorrect && (
                                                        <div>
                                                            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Correct Answer</p>
                                                            <p className="text-green-700">
                                                                {item.correctAnswer}) {question?.options?.[item.correctAnswer] || ''}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {!item.isCorrect && item.explanation && (
                                                        <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                                                            <p className="text-xs text-blue-800 font-medium mb-1">Explanation</p>
                                                            <p className="text-blue-700 text-sm leading-relaxed">{item.explanation}</p>
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                                                    <p className="text-xs text-blue-800 font-medium mb-1">Feedback</p>
                                                    <p className="text-blue-700 text-sm leading-relaxed">{item.feedback}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Actions */}
            <div className="text-center">
                <button
                    onClick={onRestart}
                    className="px-6 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                >
                    Try Again
                </button>
            </div>
        </div>
    )
}

export default Results
