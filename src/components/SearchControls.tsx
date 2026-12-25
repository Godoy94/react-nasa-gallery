import { MISSION_PRESETS, YEAR_PRESETS } from "../constants/missions";

interface SearchControlsProps {
  searchInput: string;
  activeQuery: string;
  yearStart: string;
  yearEnd: string;
  onSearchChange: (value: string) => void;
  onSelectMission: (query: string) => void;
  onYearStartChange: (value: string) => void;
  onYearEndChange: (value: string) => void;
  onSelectYearPreset: (yearStart: string, yearEnd: string) => void;
  onResetFilters: () => void;
}

export function SearchControls({
  searchInput,
  activeQuery,
  yearStart,
  yearEnd,
  onSearchChange,
  onSelectMission,
  onYearStartChange,
  onYearEndChange,
  onSelectYearPreset,
  onResetFilters,
}: SearchControlsProps) {
  const hasYearFilter = Boolean(yearStart || yearEnd);

  return (
    <section className="controls-panel" aria-label="Busca e filtros da galeria">
      <div className="search-row">
        <div className="search-field">
          <label htmlFor="nasa-search-input" className="field-label">
            Buscar fotografia espacial
          </label>
          <div className="input-wrap">
            <input
              id="nasa-search-input"
              type="search"
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Ex.: Apollo 11, James Webb, Jupiter, Hubble..."
              aria-label="Buscar fotografia espacial"
            />
            {searchInput && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => onSearchChange("")}
                aria-label="Limpar busca"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        <div className="year-filters">
          <div className="year-field">
            <label htmlFor="year-start-input" className="field-label">
              Ano inicial
            </label>
            <input
              id="year-start-input"
              type="number"
              min="1920"
              max="2026"
              placeholder="1969"
              value={yearStart}
              onChange={(event) => onYearStartChange(event.target.value)}
            />
          </div>

          <div className="year-field">
            <label htmlFor="year-end-input" className="field-label">
              Ano final
            </label>
            <input
              id="year-end-input"
              type="number"
              min="1920"
              max="2026"
              placeholder="2026"
              value={yearEnd}
              onChange={(event) => onYearEndChange(event.target.value)}
            />
          </div>

          {hasYearFilter && (
            <button type="button" className="reset-link" onClick={onResetFilters}>
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      <div className="chips-group">
        <span className="chips-label">Missões em destaque:</span>
        <div className="chips-row" role="group" aria-label="Missões curadas">
          {MISSION_PRESETS.map((mission) => {
            const isActive = activeQuery.toLowerCase() === mission.query.toLowerCase();
            return (
              <button
                key={mission.id}
                type="button"
                className={isActive ? "chip active" : "chip"}
                aria-pressed={isActive}
                title={mission.description}
                onClick={() => onSelectMission(mission.query)}
              >
                {mission.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="chips-group">
        <span className="chips-label">Período histórico:</span>
        <div className="chips-row" role="group" aria-label="Atalhos de período">
          {YEAR_PRESETS.map((preset) => {
            const isActive = yearStart === preset.yearStart && yearEnd === preset.yearEnd;
            return (
              <button
                key={preset.id}
                type="button"
                className={isActive ? "chip chip-subtle active" : "chip chip-subtle"}
                aria-pressed={isActive}
                onClick={() => onSelectYearPreset(preset.yearStart, preset.yearEnd)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
