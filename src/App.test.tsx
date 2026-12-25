import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { COLLECTION_STORAGE_KEY } from "./hooks/useSpaceCollection";

function makeNasaPayload(items: Array<{ id: string; title: string; center?: string }>, totalHits = 48, hasNext = true) {
  return {
    collection: {
      metadata: { total_hits: totalHits },
      links: hasNext ? [{ rel: "next", href: "https://images-api.nasa.gov/search?page=2" }] : [],
      items: items.map((item) => ({
        data: [
          {
            nasa_id: item.id,
            title: item.title,
            description: `Descrição detalhada de ${item.title}.`,
            date_created: "1969-07-20T00:00:00Z",
            center: item.center ?? "JSC",
            photographer: "NASA Crew",
            keywords: ["Espaço", "Missão"],
          },
        ],
        links: [
          { href: `https://images-assets.nasa.gov/${item.id}~medium.jpg`, render: "image" },
          { href: `https://images-assets.nasa.gov/${item.id}~large.jpg`, render: "image" },
        ],
      })),
    },
  };
}

function mockFetchOnce(payload: unknown, ok = true, status = 200) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
    ok,
    status,
    json: async () => payload,
  } as Response);
}

describe("App — Galeria NASA", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading skeletons initially and then renders NASA photos", async () => {
    let resolveFetch!: (value: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    render(<App />);
    expect(screen.getByLabelText("Carregando fotografias da NASA")).toBeInTheDocument();

    resolveFetch({
      ok: true,
      json: async () =>
        makeNasaPayload([
          { id: "as11-01", title: "Pouso da Apollo 11" },
          { id: "as11-02", title: "Módulo Lunar Eagle" },
        ]),
    } as Response);

    expect(await screen.findByText("Pouso da Apollo 11")).toBeInTheDocument();
    expect(screen.getByText("Módulo Lunar Eagle")).toBeInTheDocument();
  });

  it("switches query when clicking a curated mission chip", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "jwst-1", title: "Pilares da Criação", center: "STScI" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Pilares da Criação");

    await user.click(screen.getByRole("button", { name: "James Webb" }));

    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("q=James+Webb");
    });
  });

  it("maps Portuguese chip Marte to Mars query", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "mars-1", title: "Cratera Jezero", center: "JPL" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Cratera Jezero");

    await user.click(screen.getByRole("button", { name: "Marte" }));

    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("q=Mars");
    });
  });

  it("debounces free-text search input before querying the API", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "hubble-1", title: "Galáxia Sombrero" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Galáxia Sombrero");

    const input = screen.getByLabelText("Buscar fotografia espacial");
    await user.clear(input);
    await user.type(input, "Hubble");

    await waitFor(
      () => {
        const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
        expect(lastUrl).toContain("q=Hubble");
      },
      { timeout: 2000 },
    );
  });

  it("applies year range filters and era presets to API calls", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "webb-2", title: "Campo Profundo" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Campo Profundo");

    await user.click(screen.getByRole("button", { name: "Era Webb (2021–2026)" }));

    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("year_start=2021");
      expect(lastUrl).toContain("year_end=2026");
    });
  });

  it("renders error state and retries successfully when clicking Tentar novamente", async () => {
    mockFetchOnce({}, false, 500);
    mockFetchOnce(makeNasaPayload([{ id: "ok-1", title: "Recuperado com sucesso" }]));

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 500");

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Recuperado com sucesso")).toBeInTheDocument();
  });

  it("renders empty state when API returns zero items and allows resetting filters", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([], 0, false),
    } as Response);

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText("Nenhuma fotografia encontrada")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Voltar para Apollo 11" }));
    expect(screen.getByLabelText("Buscar fotografia espacial")).toHaveValue("Apollo 11");
  });

  it("opens lightbox modal with high-res preview and metadata, and closes with Escape", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "as11-99", title: "Terra Nascendo na Lua" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Terra Nascendo na Lua");

    await user.click(screen.getByRole("button", { name: "Ver em alta" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent("NASA ID: as11-99");
    expect(dialog).toHaveTextContent("NASA Crew");

    const modalImg = dialog.querySelector("img");
    expect(modalImg?.getAttribute("src")).toContain("~large.jpg");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("saves a photo to Minha Coleção, persists in localStorage, and clears collection", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "sat-1", title: "Anéis de Saturno" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Anéis de Saturno");

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(screen.getByRole("button", { name: "Na coleção" })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(COLLECTION_STORAGE_KEY) || "[]")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: /Minha Coleção/ }));
    expect(screen.getByText("Minha Coleção Espacial")).toBeInTheDocument();
    expect(screen.getByText("Anéis de Saturno")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar coleção" }));
    expect(screen.getByText("Sua coleção está vazia")).toBeInTheDocument();
  });

  it("navigates to next and previous pages", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "p-1", title: "Foto Paginada" }], 100, true),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Foto Paginada");

    const prevBtn = screen.getByRole("button", { name: "Página anterior" });
    const nextBtn = screen.getByRole("button", { name: "Próxima página" });
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();

    await user.click(nextBtn);
    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("page=2");
    });

    await user.click(screen.getByRole("button", { name: "Página anterior" }));
    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("page=1");
    });
  });

  it("toggles save directly from inside the lightbox modal", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeNasaPayload([{ id: "iss-1", title: "Aurora da ISS" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Aurora da ISS");

    await user.click(screen.getByRole("button", { name: "Ver em alta" }));
    await user.click(screen.getByRole("button", { name: "Salvar na minha coleção" }));
    expect(screen.getByRole("button", { name: "Remover da coleção" })).toBeInTheDocument();
  });
});
