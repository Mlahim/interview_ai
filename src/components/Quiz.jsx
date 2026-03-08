import { useState } from 'react'

function Quiz({ questions, format, onSubmit }) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [answers, setAnswers] = useState({})
    const [showConfirm, setShowConfirm] = useState(false)

    const current = questions[currentIndex]
    const total = questions.length
    const progress = ((currentIndex + 1) / total) * 100
    const answeredCount = Object.keys(answers).length

    const handleAnswer = (questionId, answer) => {
        setAnswers(prev => ({ ...prev, [questionId]: answer }))
    }

    const goNext = () => {
        if (currentIndex < total - 1) setCurrentIndex(prev => prev + 1)
    }

    const goPrev = () => {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1)
    }

    const handleFinish = () => {
        if (answeredCount < total) {
            setShowConfirm(true)
        } else {
            onSubmit(answers)
        }
    }

    return (
        <div className="animate-fade-in">
            {/* Progress Header */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5 mb-5">
                <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-gray-600">
                        Question <span className="font-semibold text-gray-900">{currentIndex + 1}</span> of {total}
                    </div>
                    <div className="text-sm text-gray-500">
                        {answeredCount}/{total} answered
                        <span className="ml-3 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                            {format === 'mcq' ? 'MCQ' : 'Descriptive'}
                        </span>
                    </div>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 md:p-8 mb-5" key={current.id}>
                <p className="text-base font-medium text-gray-900 mb-6 leading-relaxed">
                    <span className="text-gray-400 mr-2">{currentIndex + 1}.</span>
                    {current.question}
                </p>

                {format === 'mcq' ? (
                    <div className="space-y-2.5">
                        {Object.entries(current.options).map(([key, value]) => {
                            const isSelected = answers[current.id] === key
                            return (
                                <button
                                    key={key}
                                    onClick={() => handleAnswer(current.id, key)}
                                    className={`w-full text-left p-3.5 rounded-lg transition-all cursor-pointer border text-sm ${isSelected
                                            ? 'bg-blue-50 border-blue-600 text-gray-900'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                                        }`}
                                >
                                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-semibold mr-3 ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
                                        }`}>
                                        {key}
                                    </span>
                                    {value}
                                </button>
                            )
                        })}
                    </div>
                ) : (
                    <textarea
                        value={answers[current.id] || ''}
                        onChange={(e) => handleAnswer(current.id, e.target.value)}
                        placeholder="Type your answer here..."
                        rows={5}
                        className="w-full px-3.5 py-3 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none"
                    />
                )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
                <button
                    onClick={goPrev}
                    disabled={currentIndex === 0}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer border ${currentIndex === 0
                            ? 'opacity-40 cursor-not-allowed bg-white text-gray-400 border-gray-200'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                >
                    Previous
                </button>

                {/* Page indicator */}
                <span className="text-xs text-gray-400 hidden md:block">
                    {currentIndex + 1} / {total}
                </span>

                {currentIndex === total - 1 ? (
                    <button
                        onClick={handleFinish}
                        className="px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                        Submit Answers
                    </button>
                ) : (
                    <button
                        onClick={goNext}
                        className="px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                        Next
                    </button>
                )}
            </div>

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
                    <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm mx-4">
                        <h3 className="text-base font-semibold text-gray-900 mb-2">Unanswered Questions</h3>
                        <p className="text-sm text-gray-500 mb-5">
                            You've answered {answeredCount} out of {total} questions. Unanswered questions will be marked as blank.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Go Back
                            </button>
                            <button
                                onClick={() => { setShowConfirm(false); onSubmit(answers) }}
                                className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                            >
                                Submit Anyway
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Quiz
