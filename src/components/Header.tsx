interface HeaderProps {
  activeTab: "explore" | "collection";
  collectionCount: number;
  onTabChange: (tab: "explore" | "collection") => void;
}

export function Header({ activeTab, collectionCount, onTabChange }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-badge" aria-hidden="true">
            NASA
          </span>
          <div>
            <h1>Galeria NASA</h1>
            <p className="brand-subtitle">
              Arquivo fotográfico espacial da NASA Image &amp; Video Library
            </p>
          </div>
        </div>

        <nav className="view-tabs" aria-label="Alternar visualização">
          <button
            type="button"
            className={activeTab === "explore" ? "tab-btn active" : "tab-btn"}
            aria-pressed={activeTab === "explore"}
            onClick={() => onTabChange("explore")}
          >
            Explorar
          </button>
          <button
            type="button"
            className={activeTab === "collection" ? "tab-btn active" : "tab-btn"}
            aria-pressed={activeTab === "collection"}
            onClick={() => onTabChange("collection")}
          >
            Minha Coleção
            <span className="tab-count" aria-label={`${collectionCount} itens salvos`}>
              {collectionCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
