export default function ErrorMessage({ error, onRetry }) {
  return (
    <div className="error-container">
      <div className="error-message">
        <h3>Something went wrong</h3>
        <p>{error || 'An error occurred'}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn btn-primary mt-4">
            Try Again
          </button>
        )}
      </div>
    </div>
  )
}
