export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  hasNextPage,
  hasPreviousPage,
}) {
  const handlePrevious = () => {
    if (hasPreviousPage && currentPage > 1) {
      onPageChange(currentPage - 1)
    }
  }

  const handleNext = () => {
    if (hasNextPage && currentPage < totalPages) {
      onPageChange(currentPage + 1)
    }
  }

  return (
    <div className="pagination">
      <button
        onClick={handlePrevious}
        disabled={!hasPreviousPage}
        className="btn btn-secondary pagination-btn"
      >
        Previous
      </button>

      <span className="page-info">
        Page {currentPage} of {totalPages}
      </span>

      <button
        onClick={handleNext}
        disabled={!hasNextPage}
        className="btn btn-secondary pagination-btn"
      >
        Next
      </button>
    </div>
  )
}
