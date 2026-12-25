import { useEffect } from "react";
import { formatNasaDate } from "../services/nasaApi";
import type { NasaImageItem } from "../types/nasa";

interface LightboxModalProps {
  item: NasaImageItem;
  saved: boolean;
  onClose: () => void;
  onToggleSave: (item: NasaImageItem) => void;
}

export function LightboxModal({ item, saved, onClose, onToggleSave }: LightboxModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="lightbox-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-title"
      >
        <div className="lightbox-header">
          <div>
            <span className="lightbox-eyebrow">NASA ID: {item.nasaId}</span>
            <h2 id="lightbox-title">{item.title}</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar visualização"
          >
            Fechar
          </button>
        </div>

        <div className="lightbox-content">
          <div className="lightbox-media">
            <img src={item.highResUrl} alt={item.title} />
          </div>

          <div className="lightbox-details">
            <dl className="metadata-grid">
              <div>
                <dt>Data de registro</dt>
                <dd>{formatNasaDate(item.dateCreated)}</dd>
              </div>
              <div>
                <dt>Centro NASA</dt>
                <dd>{item.center}</dd>
              </div>
              <div>
                <dt>Fotógrafo / Crédito</dt>
                <dd>{item.photographer}</dd>
              </div>
              <div>
                <dt>Identificador</dt>
                <dd>{item.nasaId}</dd>
              </div>
            </dl>

            <div className="lightbox-description">
              <h3>Descrição do arquivo</h3>
              <p>{item.description}</p>
            </div>

            {item.keywords.length > 0 && (
              <div className="lightbox-keywords">
                <h3>Palavras-chave</h3>
                <div className="keyword-list">
                  {item.keywords.map((keyword) => (
                    <span key={keyword} className="keyword-tag">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="lightbox-actions">
              <button
                type="button"
                className={saved ? "btn-save saved" : "btn-primary"}
                aria-pressed={saved}
                onClick={() => onToggleSave(item)}
              >
                {saved ? "Remover da coleção" : "Salvar na minha coleção"}
              </button>
              <a
                href={item.archiveUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                Abrir no acervo NASA
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
