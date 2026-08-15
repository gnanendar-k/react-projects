import './movie-skeleton.css'

interface MovieSkeletonProps {
  count: number
}

function MovieSkeleton({ count }: MovieSkeletonProps) {
  return (
    <div className="movie-skeleton" role="status" aria-label="Loading movies">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="movie-skeleton__card">
          <span className="movie-skeleton__art" />
          <span className="movie-skeleton__title" />
          <span className="movie-skeleton__line" />
        </div>
      ))}
    </div>
  )
}

export default MovieSkeleton
