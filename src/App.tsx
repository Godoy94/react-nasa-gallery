import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { ImageCard } from "./components/ImageCard";
import { LightboxModal } from "./components/LightboxModal";
import { SearchControls } from "./components/SearchControls";
import { EmptyState, ErrorState, LoadingGrid } from "./components/StateFeedback";
import { useDebounce } from "./hooks/useDebounce";
import { useSpaceCollection } from "./hooks/useSpaceCollection";
import { searchNasaImages } from "./services/nasaApi";
import type { NasaImageItem } from "./types/nasa";

const DEFAULT_QUERY = "Apollo 11";

export function App() {
  const [activeTab, setActiveTab] = useState<"explore" | "collection">("explore");
  const [searchInput, setSearchInput] = useState(DEFAULT_QUERY);
  const [yearStart, setYearStart] = useState("");
  const [yearEnd, setYearEnd] = useState("");
  const [page, setPage] = useState(1);
  const [reloadCounter, setReloadCounter] = useState(0);

  const [items, setItems] = useState<NasaImageItem[]>([]);
  const [totalHits, setTotalHits] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<NasaImageItem | null>(null);

  const debouncedQuery = useDebounce(searchInput, 350);
  const effectiveQuery = debouncedQuery.trim() || DEFAULT_QUERY;

  const { collection, isSaved, toggleItem, clearCollection } = useSpaceCollection();

  useEffect(() => {
    if (activeTab !== "explore") return;

    const controller = new AbortController();
    let cancelled = false;

    async function loadImages() {
      setLoading(true);
      setError(null);
      try {
        const result = await searchNasaImages(
          {
            query: effectiveQuery,
            page,
            yearStart,
            yearEnd,
          },
          controller.signal,
        );
        if (!cancelled) {
          setItems(result.items);
          setTotalHits(result.totalHits);
          setHasNextPage(result.hasNextPage);
        }
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === "AbortError")) {
          const message =
            err instanceof Error
              ? err.message
              : "Erro inesperado ao comunicar com a API da NASA.";
          setError(message);
          setItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadImages();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab, effectiveQuery, page, yearStart, yearEnd, reloadCounter]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setPage(1);
  }, []);

  const handleSelectMission = useCallback((query: string) => {
    setSearchInput(query);
    setPage(1);
    setActiveTab("explore");
  }, []);

  const handleYearStartChange = useCallback((value: string) => {
    setYearStart(value);
    setPage(1);
  }, []);

  const handleYearEndChange = useCallback((value: string) => {
    setYearEnd(value);
    setPage(1);
  }, []);

  const handleSelectYearPreset = useCallback((start: string, end: string) => {
    setYearStart(start);
    setYearEnd(end);
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchInput(DEFAULT_QUERY);
    setYearStart("");
    setYearEnd("");
    setPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    setReloadCounter((count) => count + 1);
  }, []);

  const formattedTotal = new Intl.NumberFormat("pt-BR").format(totalHits);

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        collectionCount={collection.length}
        onTabChange={setActiveTab}
      />

      <main className="container main-content">
        {activeTab === "explore" ? (
          <>
            <SearchControls
              searchInput={searchInput}
              activeQuery={effectiveQuery}
              yearStart={yearStart}
              yearEnd={yearEnd}
              onSearchChange={handleSearchChange}
              onSelectMission={handleSelectMission}
              onYearStartChange={handleYearStartChange}
              onYearEndChange={handleYearEndChange}
              onSelectYearPreset={handleSelectYearPreset}
              onResetFilters={handleResetFilters}
            />

            <div className="results-bar">
              <p className="results-summary">
                {loading
                  ? "Consultando acervo fotográfico da NASA..."
                  : `Exibindo ${items.length} imagens de ${formattedTotal} resultados para "${effectiveQuery}"`}
              </p>
              <span className="page-pill">Página {page}</span>
            </div>

            {loading ? (
              <LoadingGrid />
            ) : error ? (
              <ErrorState message={error} onRetry={handleRetry} />
            ) : items.length === 0 ? (
              <EmptyState
                title="Nenhuma fotografia encontrada"
                description="Tente outro termo de busca ou amplie o intervalo de anos selecionado."
                actionLabel="Voltar para Apollo 11"
                onAction={handleResetFilters}
              />
            ) : (
              <>
                <section className="gallery-grid" aria-label="Resultados da galeria NASA">
                  {items.map((item) => (
                    <ImageCard
                      key={item.nasaId}
                      item={item}
                      saved={isSaved(item.nasaId)}
                      onOpen={setSelectedItem}
                      onToggleSave={toggleItem}
                    />
                  ))}
                </section>

                <nav className="pagination-bar" aria-label="Paginação de resultados">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Página anterior
                  </button>
                  <span className="pagination-info">Página {page}</span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={!hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Próxima página
                  </button>
                </nav>
              </>
            )}
          </>
        ) : (
          <section aria-label="Minha coleção espacial">
            <div className="collection-header">
              <div>
                <h2>Minha Coleção Espacial</h2>
                <p className="results-summary">
                  {collection.length === 0
                    ? "Você ainda não salvou nenhuma fotografia."
                    : `${collection.length} fotografia(s) salva(s) neste navegador.`}
                </p>
              </div>
              {collection.length > 0 && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={clearCollection}
                >
                  Limpar coleção
                </button>
              )}
            </div>

            {collection.length === 0 ? (
              <EmptyState
                title="Sua coleção está vazia"
                description="Explore o acervo da NASA e clique em Salvar para montar sua coleção pessoal."
                actionLabel="Explorar galeria"
                onAction={() => setActiveTab("explore")}
              />
            ) : (
              <div className="gallery-grid">
                {collection.map((item) => (
                  <ImageCard
                    key={item.nasaId}
                    item={item}
                    saved={true}
                    onOpen={setSelectedItem}
                    onToggleSave={toggleItem}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Dados públicos fornecidos pela NASA Image and Video Library API.</span>
          <span>Galeria NASA • React 19 + TypeScript</span>
        </div>
      </footer>

      {selectedItem && (
        <LightboxModal
          item={selectedItem}
          saved={isSaved(selectedItem.nasaId)}
          onClose={() => setSelectedItem(null)}
          onToggleSave={toggleItem}
        />
      )}
    </div>
  );
}

export default App;
