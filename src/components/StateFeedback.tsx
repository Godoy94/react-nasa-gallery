export function LoadingGrid() {
  return (
    <section className="gallery-grid" aria-label="Carregando fotografias da NASA" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-thumb" />
          <div className="skeleton-body">
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
            <div className="skeleton-line medium" />
          </div>
        </div>
      ))}
    </section>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <section className="feedback-box error-box" role="alert">
      <h2>Não foi possível carregar o acervo</h2>
      <p>{message}</p>
      <button type="button" className="btn-primary" onClick={onRetry}>
        Tentar novamente
      </button>
    </section>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <section className="feedback-box" role="status">
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  );
}
