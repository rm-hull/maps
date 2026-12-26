import L from "leaflet";
import { describe, expect, it } from "vitest";
import { baseLayers } from "./layer";

function historicalLayer(name: string) {
  const layer = baseLayers.items.find((item) => item.provider === "Historical" && item.name === name);
  if (!layer) {
    throw new Error(`Missing historical layer: ${name}`);
  }
  return layer;
}

describe("historical raster bounds", () => {
  it("uses individual NLS extents for sources in the 25-inch mosaic", () => {
    const layer = historicalLayer("OS 25 Inch, 1892-1914");
    const lincolnshire = layer.tiles.find((tile) => tile.url.includes("/lincolnshire/"));
    const northumberland = layer.tiles.find((tile) => tile.url.includes("/northumberland/"));
    const cumberland = layer.tiles.find((tile) => tile.url.includes("/cumberland/"));
    const wales = layer.tiles.find((tile) => tile.url.includes("/wales/"));

    expect(layer.tiles.every((tile) => tile.options?.bounds)).toBe(true);
    expect(lincolnshire?.options?.bounds).toEqual(
      L.latLngBounds([52.62454511, -0.98214098], [53.72958537, 0.39297708])
    );
    expect(northumberland?.options?.bounds).toEqual(
      L.latLngBounds([54.78749059, -2.62947412], [55.816712, -1.41314528])
    );
    expect(cumberland?.options?.bounds).toEqual(L.latLngBounds([54.18201614, -3.64374052], [55.13940088, -2.32946118]));
    expect(wales?.options?.bounds).toEqual(L.latLngBounds([51.38204717, -5.32816813], [53.32225405, -2.62572771]));
    expect(lincolnshire?.options?.bounds).not.toEqual(northumberland?.options?.bounds);
  });

  it("bounds each tile in the large-scale OS mosaics", () => {
    const layerNames = ["OS 1:1,250 A,B,C ed., 1948-1973", "OS 1:2,500 A ed., 1948-1974"];

    for (const name of layerNames) {
      expect(historicalLayer(name).tiles.every((tile) => tile.options?.bounds)).toBe(true);
    }
  });

  it("preserves standalone bounds and leaves unmatched sources unbounded", () => {
    const oneInchTile = historicalLayer("OS One Inch, 1885-1900").tiles[0];
    const mapTilerTile = historicalLayer("OS 1:25,000 1937-1961").tiles[0];
    const atlasTile = historicalLayer("Times Survey Atlas, 1920").tiles[0];

    expect(oneInchTile.options?.bounds).toEqual(L.latLngBounds([49.76831482, -8.24274385], [60.99800054, 1.91376739]));
    expect(oneInchTile.options?.maxNativeZoom).toBe(16);
    expect(mapTilerTile.options?.bounds).toBeUndefined();
    expect(mapTilerTile.options?.maxNativeZoom).toBe(16);
    expect(atlasTile.options?.bounds).toBeUndefined();
  });

  it("includes the NLS first-edition six-inch county mosaic", () => {
    const layer = historicalLayer("OS Six Inch, 1830s-1880s");
    const anglesey = layer.tiles.find((tile) => tile.url.includes("six-inch-anglesey"));
    const ireland = layer.tiles.find((tile) => tile.url.includes("/cork/"));

    expect(layer.tiles).toHaveLength(86);
    expect(layer.tiles.every((tile) => tile.options?.bounds)).toBe(true);
    expect(anglesey?.options?.bounds).toEqual(L.latLngBounds([53.10695252, -4.70822606], [53.44307029, -3.9587775]));
    expect(ireland?.options?.bounds).toEqual(L.latLngBounds([51.40258781, -10.23721339], [52.39230378, -7.81929155]));
  });

  it("includes the NLS air-photo correction tiles and 1:10,560 mosaic", () => {
    const photos1250 = historicalLayer("OS 1:1,250 Air Photos, 1944-50");
    const photos10560 = historicalLayer("OS Air Photos 1:10,560, 1944-50");
    const correction = photos1250.tiles.find((tile) => tile.url.includes("238223269"));
    const scotland = photos10560.tiles.find((tile) => tile.url.endsWith("air-photo/{z}/{x}/{y}.png"));

    expect(photos1250.tiles).toHaveLength(4);
    expect(photos1250.tiles.every((tile) => tile.options?.bounds)).toBe(true);
    expect(correction?.options?.bounds).toEqual(L.latLngBounds([52.46626715, 1.7154172], [52.47266775, 1.72436262]));
    expect(photos10560.tiles).toHaveLength(2);
    expect(photos10560.tiles.every((tile) => tile.options?.bounds)).toBe(true);
    expect(scotland?.options?.bounds).toEqual(L.latLngBounds([50.36009731, -5.20430923], [57.52642213, -1.99884319]));
  });
});
