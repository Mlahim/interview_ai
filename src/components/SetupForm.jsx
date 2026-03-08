import { useState } from 'react'

const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

function SetupForm({ onSubmit }) {
    const [position, setPosition] = useState('')
    const [role, setRole] = useState('')
    const [format, setFormat] = useState('mcq')
    const [quantity, setQuantity] = useState(10)
    const [difficulty, setDifficulty] = useState('Medium')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!position.trim() || !role.trim()) return
        onSubmit({ position: position.trim(), role: role.trim(), format, quantity, difficulty })
    }

    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                    Prepare for Your Next Interview
                </h1>
                <p className="text-gray-500 text-base max-w-lg mx-auto">
                    Generate tailored interview questions, practice your answers, and get instant AI-powered feedback.
                </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 md:p-8 animate-slide-up">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">
                    Configure Your Test
                </h2>

                {/* Position & Role */}
                <div className="grid md:grid-cols-2 gap-5 mb-6">
                    <div>
                        <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Position
                        </label>
                        <input
                            id="position"
                            type="text"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            placeholder="e.g. Frontend Developer"
                            required
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-shadow"
                        />
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Company / Role
                        </label>
                        <input
                            id="role"
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g. Senior Engineer at Google"
                            required
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-shadow"
                        />
                    </div>
                </div>

                {/* Format */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Question Format</label>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setFormat('mcq')}
                            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all cursor-pointer border ${format === 'mcq'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            Multiple Choice (MCQ)
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormat('descriptive')}
                            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all cursor-pointer border ${format === 'descriptive'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            Descriptive
                        </button>
                    </div>
                </div>

                {/* Quantity & Difficulty row */}
                <div className="grid md:grid-cols-2 gap-5 mb-8">
                    <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Number of Questions
                        </label>
                        <select
                            id="quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm cursor-pointer"
                        >
                            {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((n) => (
                                <option key={n} value={n}>{n} questions</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Difficulty Level</label>
                        <div className="flex gap-2">
                            {DIFFICULTIES.map((d) => (
                                <button
                                    key={d}
                                    type="button"
                                    onClick={() => setDifficulty(d)}
                                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer border ${difficulty === d
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 active:bg-blue-800 transition-colors cursor-pointer"
                >
                    Generate Questions
                </button>
            </form>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-5 mt-12">
                <div className="text-center p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">AI-Generated</h3>
                    <p className="text-gray-500 text-xs">Questions tailored to your specific role and position</p>
                </div>
                <div className="text-center p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Instant Evaluation</h3>
                    <p className="text-gray-500 text-xs">Get your answers scored and graded in seconds</p>
                </div>
                <div className="text-center p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Learn & Improve</h3>
                    <p className="text-gray-500 text-xs">Detailed explanations for every incorrect answer</p>
                </div>
            </div>
        </div>
    )
}

export default SetupForm
