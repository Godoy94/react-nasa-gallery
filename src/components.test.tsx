import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Header } from "./components/Header";
import { SearchControls } from "./components/SearchControls";
import { EmptyState, ErrorState } from "./components/StateFeedback";

describe("UI Components", () => {
  it("Header highlights active tab and shows collection badge count", async () => {
    const onTabChange = vi.fn();
    const user = userEvent.setup();
    render(<Header activeTab="explore" collectionCount={4} onTabChange={onTabChange} />);

    expect(screen.getByText("Galeria NASA")).toBeInTheDocument();
    expect(screen.getByLabelText("4 itens salvos")).toHaveTextContent("4");

    await user.click(screen.getByRole("button", { name: /Minha Coleção/ }));
    expect(onTabChange).toHaveBeenCalledWith("collection");
  });

  it("SearchControls renders all curated mission chips and clear button", async () => {
    const onSearchChange = vi.fn();
    const onResetFilters = vi.fn();
    const user = userEvent.setup();

    render(
      <SearchControls
        searchInput="Saturn"
        activeQuery="Saturn"
        yearStart="2000"
        yearEnd="2020"
        onSearchChange={onSearchChange}
        onSelectMission={vi.fn()}
        onYearStartChange={vi.fn()}
        onYearEndChange={vi.fn()}
        onSelectYearPreset={vi.fn()}
        onResetFilters={onResetFilters}
      />,
    );

    expect(screen.getByRole("button", { name: "Saturno" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(onSearchChange).toHaveBeenCalledWith("");

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });

  it("ErrorState invokes retry callback", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<ErrorState message="Falha na conexão" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("EmptyState renders optional action button", async () => {
    const onAction = vi.fn();
    const user = userEvent.setup();
    render(
      <EmptyState
        title="Nada por aqui"
        description="Tente novamente"
        actionLabel="Recarregar"
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Recarregar" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
