import L from "leaflet";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "../../../test/utils";
import type { LayerOption } from "../../../config/layer";
import { Layers } from "./Layers";

const mockUseMap = vi.fn<() => L.Map>();

vi.mock("react-leaflet", () => ({
  useMap: (): L.Map => mockUseMap(),
}));

vi.mock("../../../config/layer", () => ({
  baseLayers: { group: () => [] },
  OVERLAYS: {},
  isHighDefinitionTileSet: vi.fn(),
}));

vi.mock("../../../hooks/useGeneralSettings", () => ({
  useGeneralSettings: () => ({ settings: undefined, updateSettings: vi.fn() }),
}));

vi.mock("@/components/ui/color-mode", () => ({
  useColorModeValue: (light: string) => light,
}));

vi.mock("../Control", () => ({
  Control: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@maplibre/maplibre-gl-leaflet", () => ({}));

describe("Layers raster bounds", () => {
  const map = {
    getMaxZoom: () => 18,
    getZoom: () => 10,
    removeLayer: vi.fn(),
  } as unknown as L.Map;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseMap.mockReturnValue(map);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("forwards configured bounds unchanged to Leaflet", () => {
    const bounds = L.latLngBounds([51.4, -0.3], [51.6, 0.1]);
    const tileLayer = vi.spyOn(L, "tileLayer").mockReturnValue({ addTo: vi.fn() } as unknown as L.TileLayer);
    const layer: LayerOption = {
      name: "Historical map",
      provider: "Historical",
      tiles: [{ type: "raster", url: "https://tiles.example/{z}/{x}/{y}.png", options: { bounds } }],
    };

    render(<Layers defaultLayer={layer} />);

    expect(tileLayer).toHaveBeenCalledWith("https://tiles.example/{z}/{x}/{y}.png", { bounds });
  });

  it("preserves unbounded raster behavior", () => {
    const tileLayer = vi.spyOn(L, "tileLayer").mockReturnValue({ addTo: vi.fn() } as unknown as L.TileLayer);
    const layer: LayerOption = {
      name: "Unbounded map",
      provider: "Historical",
      tiles: [{ type: "raster", url: "https://tiles.example/{z}/{x}/{y}.png" }],
    };

    render(<Layers defaultLayer={layer} />);

    expect(tileLayer).toHaveBeenCalledWith("https://tiles.example/{z}/{x}/{y}.png", undefined);
  });

  it("forwards distinct bounds for each raster source in a mosaic", () => {
    const firstBounds = L.latLngBounds([50, -3], [52, -1]);
    const secondBounds = L.latLngBounds([53, -1], [55, 1]);
    const tileLayer = vi.spyOn(L, "tileLayer").mockReturnValue({ addTo: vi.fn() } as unknown as L.TileLayer);
    const layer: LayerOption = {
      name: "Historical mosaic",
      provider: "Historical",
      tiles: [
        { type: "raster", url: "https://first.example/{z}/{x}/{y}.png", options: { bounds: firstBounds } },
        { type: "raster", url: "https://second.example/{z}/{x}/{y}.png", options: { bounds: secondBounds } },
      ],
    };

    render(<Layers defaultLayer={layer} />);

    expect(tileLayer).toHaveBeenNthCalledWith(1, "https://first.example/{z}/{x}/{y}.png", { bounds: firstBounds });
    expect(tileLayer).toHaveBeenNthCalledWith(2, "https://second.example/{z}/{x}/{y}.png", { bounds: secondBounds });
  });
});
