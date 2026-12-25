import { formatNasaDate } from "../services/nasaApi";
import type { NasaImageItem } from "../types/nasa";

interface ImageCardProps {
  item: NasaImageItem;
  saved: boolean;
  onOpen: (item: NasaImageItem) => void;
  onToggleSave: (item: NasaImageItem) => void;
}

export function ImageCard({ item, saved, onOpen, onToggleSave }: ImageCardProps) {
  return (
    <article className="photo-card">
      <button
        type="button"
        className="photo-thumb-btn"
        onClick={() => onOpen(item)}
        aria-label={`Abrir detalhes de ${item.title}`}
      >
        <img src={item.previewUrl} alt={item.title} loading="lazy" />
        <span className="photo-center-pill">{item.center}</span>
      </button>

      <div className="photo-card-body">
        <div className="photo-meta-row">
          <time dateTime={item.dateCreated}>{formatNasaDate(item.dateCreated)}</time>
          <span className="nasa-id-code">{item.nasaId}</span>
        </div>

        <h2 className="photo-title">
          <button type="button" className="title-btn" onClick={() => onOpen(item)}>
            {item.title}
          </button>
        </h2>

        <p className="photo-excerpt">{item.description}</p>

        <div className="photo-card-actions">
          <button type="button" className="btn-secondary" onClick={() => onOpen(item)}>
            Ver em alta
          </button>
          <button
            type="button"
            className={saved ? "btn-save saved" : "btn-save"}
            aria-pressed={saved}
            onClick={() => onToggleSave(item)}
          >
            {saved ? "Na coleção" : "Salvar"}
          </button>
        </div>
      </div>
    </article>
  );
}
