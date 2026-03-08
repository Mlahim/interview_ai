function LoadingSpinner({ message = 'Loading...' }) {
    return (
        <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
            {/* Spinner */}
            <div className="relative w-12 h-12 mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-gray-200" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 animate-spin" />
            </div>

            <p className="text-base text-gray-900 font-medium mb-1">{message}</p>
            <p className="text-sm text-gray-400">This may take a few seconds</p>
        </div>
    )
}

export default LoadingSpinner
