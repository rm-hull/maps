import { createListCollection } from "@chakra-ui/react";
import { LatLngBounds } from "leaflet";
import { TileLayer, WMSTileLayer } from "react-leaflet";
import { CompanyDataLayer } from "@/components/map/layers/custom/CompanyDataLayer";
import { FuelPricesLayer } from "@/components/map/layers/custom/FuelPricesLayer";
import { GeodsPointsOfInterestLayer } from "@/components/map/layers/custom/GeodsPointsOfInterestLayer";
import { GeographLayer } from "@/components/map/layers/custom/GeographLayer";
import { GeonamesLayer } from "@/components/map/layers/custom/GeonamesLayer";
import { GpsRoutesLayer } from "@/components/map/layers/custom/GpsRoutesLayer";
import { GridlinesLayer } from "@/components/map/layers/custom/GridlinesLayer";
import { NextDeparturesLayer } from "@/components/map/layers/custom/NextDeparturesLayer";
import { PostcodePolygonsLayer } from "@/components/map/layers/custom/PostcodePolygonsLayer";
import { StreetLevelCrimeLayer } from "@/components/map/layers/custom/StreetLevelCrimeLayer";
import { StreetManagerLayer } from "@/components/map/layers/custom/StreetManagerLayer";
import { WeatherLayer } from "@/components/map/layers/custom/WeatherLayer";
import { MapLibreLayer } from "@/components/map/layers/MapLibreLayer";
import { Scale } from "@/components/map/Scale";

const RAIN_RATE_SCALE = [
  { color: "#FFFFFF00", value: "0" },
  { color: "#80FFFF" },
  { color: "#00FFFF", value: "0.2" },
  { color: "#00C0FF" },
  { color: "#0080FF", value: "1" },
  { color: "#0040FF" },
  { color: "#0000FF", value: "3" },
  { color: "#0040C0" },
  { color: "#008080", value: "5" },
  { color: "#00C040" },
  { color: "#00FF00", value: "7" },
  { color: "#40FF00" },
  { color: "#80FF00", value: "9" },
  { color: "#C0FF00" },
  { color: "#FFFF00", value: "15" },
  { color: "#FFC000" },
  { color: "#FF8000", value: "25" },
  { color: "#FF6000" },
  { color: "#FF4000", value: "35" },
  { color: "#FF2000" },
  { color: "#FF0000", value: "45" },
  { color: "#C00000" },
  { color: "#800000", value: "55" },
  { color: "#800020" },
  { color: "#800040" },
  { color: "#800080", value: "150" },
];

export type Tile = {
  type: "raster" | "vector";
  url: string;
  options?: L.TileLayerOptions;
};

export type LayerOption = {
  name: string;
  provider: string;
  tiles: Tile[];
  attribution?: string;
};

export type Overlay = {
  minZoom: number;
  maxZoom?: number;
  component: React.ComponentType<{ bounds: LatLngBounds }>;
};

const VITE_MAPPROXY_BASE_URL = import.meta.env.VITE_MAPPROXY_BASE_URL as string | undefined;
const OS_DATAHUB_API_KEY = import.meta.env.VITE_OS_DATAHUB_API_KEY as string | undefined;
const THUNDERFOREST_API_KEY = import.meta.env.VITE_THUNDERFOREST_API_KEY as string | undefined;
const TOMTOM_API_KEY = import.meta.env.VITE_TOMTOM_API_KEY as string | undefined;
const CARTO_API_KEY = import.meta.env.VITE_CARTO_API_KEY as string | undefined;

function createExtent(west: number, south: number, east: number, north: number): LatLngBounds {
  return new LatLngBounds([south, west], [north, east]);
}

function createMoasaicRasterTile(url: string, extent: [number, number, number, number]): Tile {
  const [west, south, east, north] = extent;
  return { type: "raster", url, options: { bounds: createExtent(west, south, east, north) } };
}

function createRasterLayer(name: string, provider: string, url: string, options?: L.TileLayerOptions): LayerOption {
  return {
    name,
    tiles: [{ url, options, type: "raster" }],
    provider,
  };
}

function createVectorLayer(name: string, provider: string, url: string): LayerOption {
  return {
    name,
    provider,
    tiles: [
      {
        type: "vector",
        url,
      },
    ],
  };
}

const BASE_LAYERS: LayerOption[] = [
  createVectorLayer(
    "Positron",
    "Carto",
    `https://basemaps.cartocdn.com/gl/positron-gl-style/style.json?key=${CARTO_API_KEY}`
  ),
  createVectorLayer(
    "Dark Matter",
    "Carto",
    `https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json?key=${CARTO_API_KEY}`
  ),
  createVectorLayer(
    "Voyager",
    "Carto",
    `https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json?key=${CARTO_API_KEY}`
  ),

  createRasterLayer(
    "World TopoMap",
    "ESRI",
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
  ),
  createRasterLayer(
    "World Imagery",
    "ESRI",

    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
  ),
  createRasterLayer(
    "World Gray Canvas",
    "ESRI",
    "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    { maxNativeZoom: 16, maxZoom: 17 }
  ),
  createVectorLayer("Bright", "Open Free Map", "https://tiles.openfreemap.org/styles/bright"),
  createVectorLayer("Liberty", "Open Free Map", "https://tiles.openfreemap.org/styles/liberty"),
  createVectorLayer("Positron", "Open Free Map", "https://tiles.openfreemap.org/styles/positron"),
  createRasterLayer("OpenStreetMap", "Open Street Map", "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    referrerPolicy: "origin-when-cross-origin",
  }),
  createRasterLayer("OpenTopoMap", "Open Street Map", "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 15,
    maxNativeZoom: 15,
    opacity: 0.8,
  }),
  createRasterLayer("CyclOSM", "Open Street Map", "https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png"),
  createRasterLayer("Humanitarian", "Open Street Map", "https://tile-c.openstreetmap.fr/hot/{z}/{x}/{y}.png"),
  createRasterLayer(
    "SLUB",
    "Open Street Map",
    "https://tile-4.kartenforum.slub-dresden.de/styles/maptiler-basic-v2/{z}/{x}/{y}{r}.png"
  ),
  createRasterLayer(
    "Skobbler Night",
    "Open Street Map",
    "https://tiles2-bc7b4da77e971c12cb0e069bffcf2771.skobblermaps.com/TileService/tiles/2.0/01021113210/2/{z}/{x}/{y}.png{r}?traffic=false"
  ),
  {
    name: "Leisure",
    provider: "Ordnance Survey",
    tiles: [
      {
        type: "raster",
        url: `${VITE_MAPPROXY_BASE_URL}/mapproxy/wmts/wmts/leisure_3857/grid_3857/{z}/{x}/{y}.png`,
        options: {
          tileSize: 256,
          maxZoom: 16,
          maxNativeZoom: 15,
          opacity: 0.8,
        },
      },
      {
        type: "raster",
        url: `https://api.os.uk/maps/raster/v1/zxy/Road_3857/{z}/{x}/{y}.png?key=${OS_DATAHUB_API_KEY}`,
        options: { minZoom: 17 },
      },
    ],
  },
  createRasterLayer(
    "Roads",
    "Ordnance Survey",
    `https://api.os.uk/maps/raster/v1/zxy/Road_3857/{z}/{x}/{y}.png?key=${OS_DATAHUB_API_KEY}`,
    {
      minZoom: 17,
    }
  ),
  createRasterLayer(
    "Outdoor",
    "Ordnance Survey",
    `https://api.os.uk/maps/raster/v1/zxy/Outdoor_3857/{z}/{x}/{y}.png?key=${OS_DATAHUB_API_KEY}`,
    { minZoom: 17 }
  ),
  createRasterLayer(
    "Light",
    "Ordnance Survey",
    `https://api.os.uk/maps/raster/v1/zxy/Light_3857/{z}/{x}/{y}.png?key=${OS_DATAHUB_API_KEY}`,
    {
      minZoom: 17,
    }
  ),
  createVectorLayer("Alidade Smooth", "Stadia", "https://tiles-eu.stadiamaps.com/styles/alidade_smooth.json"),
  createVectorLayer("Alidade Smooth Dark", "Stadia", "https://tiles-eu.stadiamaps.com/styles/alidade_smooth_dark.json"),
  createVectorLayer("OSMBright", "Stadia", "https://tiles-eu.stadiamaps.com/styles/osm_bright.json"),
  createVectorLayer("Stamen Toner", "Stadia", "https://tiles-eu.stadiamaps.com/styles/stamen_toner.json"),
  createVectorLayer("Stamen Watercolor", "Stadia", "https://tiles-eu.stadiamaps.com/styles/stamen_watercolor.json"),
  createVectorLayer("Terrain", "Stadia", "https://tiles-eu.stadiamaps.com/styles/stamen_terrain.json"),
  createRasterLayer(
    "Atlas",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/atlas/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),
  createRasterLayer(
    "Cycle",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/cycle/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),

  createRasterLayer(
    "Landscape",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/landscape/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),
  createRasterLayer(
    "Mobile Atlas",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/mobile-atlas/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),
  createRasterLayer(
    "Neighbourhood",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/neighbourhood/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),
  createRasterLayer(
    "Outdoors",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/outdoors/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),
  createRasterLayer(
    "Transport",
    "Thunderforest",
    `https://{s}.tile.thunderforest.com/transport/{z}/{x}/{y}{r}.png?apikey=${THUNDERFOREST_API_KEY}`
  ),

  createRasterLayer(
    "OS 1:25,000 1937-1961",
    "Historical",
    "https://api.maptiler.com/tiles/uk-osgb25k1937/{z}/{x}/{y}.jpg?key=7Y0Q1ck46BnB8cXXXg8X",
    { maxNativeZoom: 16 }
  ),
  createRasterLayer(
    "OS One Inch, 1885-1900",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/1inch_2nd_ed/{z}/{x}/{y}.png",
    { maxNativeZoom: 16, bounds: createExtent(-8.24274385, 49.76831482, 1.91376739, 60.99800054) }
  ),
  {
    name: "OS 25 Inch, 1892-1914",
    provider: "Historical",
    tiles: [
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/lincolnshire/{z}/{x}/{y}.png",
        [-0.98214098, 52.62454511, 0.39297708, 53.72958537]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/nottinghamshire/{z}/{x}/{y}.png",
        [-1.34505599, 52.77547183, -0.61772974, 53.51555474]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/lancashire/{z}/{x}/{y}.png",
        [-3.30334555, 53.30663411, -1.97913741, 54.43678006]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/yorkshire/{z}/{x}/{y}.png",
        [-2.6000931, 53.29010088, 0.16872066, 54.65480667]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/Shrop_Derby/{z}/{x}/{y}.png",
        [-3.25587511, 52.30376421, -1.16031146, 53.49950254]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/25_inch_holes_england/{z}/{x}/{y}.png",
        [-6.39247979, 49.87532392, 1.74496421, 55.78194849]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/channel-islands/25-inch/{z}/{x}/{y}.png",
        [-2.68664992, 49.41928582, -2.5161382, 49.50862761]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/wiltshire2nd/{z}/{x}/{y}.png",
        [-2.37332996, 50.93521792, -1.47386872, 51.7211708]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/suffolk/{z}/{x}/{y}.png",
        [0.38434815, 51.91733365, 1.77691844, 52.59845932]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/cambridge/{z}/{x}/{y}.png",
        [-0.28477358, 51.99096595, 0.53218551, 52.74718742]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/devon2nd/{z}/{x}/{y}.png",
        [-4.68578274, 50.19596947, -2.85429358, 51.25544162]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/sussex/{z}/{x}/{y}.png",
        [-0.96092113, 50.71514244, 0.89876941, 51.15439975]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/bedfordshire/{z}/{x}/{y}.png",
        [-0.72643168, 51.79478538, -0.12376092, 52.33354219]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/dorset/{z}/{x}/{y}.png",
        [-2.97270687, 50.50924959, -1.80231259, 51.08428049]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/london/{z}/{x}/{y}.png",
        [-0.37189926, 51.34687914, 0.11972797, 51.63974055]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/kent/{z}/{x}/{y}.png",
        [-0.05272734, 50.9063342, 1.47901457, 51.52104535]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/northumberland/{z}/{x}/{y}.png",
        [-2.62947412, 54.78749059, -1.41314528, 55.816712]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/hampshire/{z}/{x}/{y}.png",
        [-1.99130861, 50.56272562, -0.71192368, 51.36099705]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/great-yarmouth-addition/{z}/{x}/{y}.png",
        [1.63404436, 52.56475703, 1.74627081, 52.7723746]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/berkshire/{z}/{x}/{y}.png",
        [-1.72394237, 51.32869172, -0.57140774, 51.78030172]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch_holes_england/104194125/{z}/{x}/{y}.png",
        [0.73058489, 51.6040178, 0.79442354, 51.62280209]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch_holes_england/104194119/{z}/{x}/{y}.png",
        [0.66045285, 51.60443451, 0.72497237, 51.62338954]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch_holes_england/135198775/{z}/{x}/{y}.png",
        [-3.05116817, 51.67049797, -3.01192606, 51.68801129]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/middlesex/{z}/{x}/{y}.png",
        [-0.54507264, 51.37536536, 0.01592089, 51.72631434]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/surrey/{z}/{x}/{y}.png",
        [-0.87490842, 51.05837643, 0.06366696, 51.46680948]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/newcastle_addition/{z}/{x}/{y}.png",
        [-1.67401135, 54.9703319, -1.51844781, 55.00214391]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/cornwall/{z}/{x}/{y}.png",
        [-6.39116352, 49.87541744, -4.15780631, 50.94521927]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/huntingdon/{z}/{x}/{y}.png",
        [-0.50215841, 52.14846915, 0.07114488, 52.59905142]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/rutland/{z}/{x}/{y}.png",
        [-0.80905919, 52.54296623, -0.41142735, 52.76272782]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch_holes_england/103683170/{z}/{x}/{y}.png",
        [1.36837543, 51.22731547, 1.40715588, 51.24485759]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/essex/{z}/{x}/{y}.png",
        [-0.03267314, 51.44214626, 1.30463093, 52.08249279]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/hertfordshire/{z}/{x}/{y}.png",
        [-0.75908944, 51.59221335, 0.2267022, 52.08805528]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/somerset/{z}/{x}/{y}.png",
        [-3.8385571, 50.8210658, -2.21196942, 51.50398795]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/132280016/{z}/{x}/{y}.png",
        [-1.4855881, 54.99927699, -1.4436005, 55.01627662]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/edinburgh_west/{z}/{x}/{y}.png",
        [-3.38626737, 55.86981547, -3.18743284, 56.00284681]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/hertfordshire/{z}/{x}/{y}.png",
        [-0.75908944, 51.59221335, 0.2267022, 52.08805528]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch_holes_england/103676684/{z}/{x}/{y}.png",
        [-0.07961362, 51.33300049, 0.02252841, 51.36547929]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/london/{z}/{x}/{y}.png",
        [-0.37189926, 51.34687914, 0.11972797, 51.63974055]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch_holes_england/104194125/{z}/{x}/{y}.png",
        [0.73058489, 51.6040178, 0.79442354, 51.62280209]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/128075868/{z}/{x}/{y}.png",
        [-2.75380506, 53.73946861, -2.70127294, 53.75831308]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/114581170/{z}/{x}/{y}.png",
        [-2.36405049, 53.392916, -2.12570773, 53.43405367]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/cheshire/{z}/{x}/{y}.png",
        [-3.19947468, 52.94035036, -1.81467763, 53.52006674]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/cumberland/{z}/{x}/{y}.png",
        [-3.64374052, 54.18201614, -2.32946118, 55.13940088]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/durham/{z}/{x}/{y}.png",
        [-2.31146728, 54.43547823, -1.10901123, 55.00149331]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/buckingham/{z}/{x}/{y}.png",
        [-1.13092533, 51.42837351, -0.46504686, 52.18420738]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/gloucester_additions/{z}/{x}/{y}.png",
        [-2.67363671, 51.43830613, -2.02741279, 51.84967967]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/gloucester2nd/{z}/{x}/{y}.png",
        [-2.73126684, 51.40858088, -1.58362078, 52.18417117]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/herefordshire/{z}/{x}/{y}.png",
        [-3.11732569, 51.81298406, -2.30247294, 52.3812107]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/lancashire/{z}/{x}/{y}.png",
        [-3.30334555, 53.30663411, -1.97913741, 54.43678006]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/leicestershire/{z}/{x}/{y}.png",
        [-1.59318644, 52.39941727, -0.65914816, 52.9654077]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/norfolk/{z}/{x}/{y}.png",
        [0.16836448, 52.3516872, 1.74488967, 52.99387844]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/northampton/{z}/{x}/{y}.png",
        [-1.34229875, 51.98015315, -0.1265118, 52.68835273]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/stafford/{z}/{x}/{y}.png",
        [-2.52837589, 52.41033613, -1.55375127, 53.2240971]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/oxford/{z}/{x}/{y}.png",
        [-1.72566688, 51.45899574, -0.84904463, 52.17094788]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/warwick/{z}/{x}/{y}.png",
        [-2.01768713, 51.97954405, -1.1965525, 52.67636438]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/westmorland/{z}/{x}/{y}.png",
        [-3.13735061, 54.1562556, -2.20192127, 54.67932297]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/worcestershire/{z}/{x}/{y}.png",
        [-2.68760809, 51.9602297, -1.68919539, 52.52899813]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/wales/{z}/{x}/{y}.png",
        [-5.32816813, 51.38204717, -2.62572771, 53.32225405]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/carmarthen_addition/{z}/{x}/{y}.png",
        [-4.62570086, 51.73921224, -4.58378359, 51.82968445]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/scotland_1/{z}/{x}/{y}.png",
        [-7.70343904, 54.6290743, -2.00843774, 58.52833119]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/scotland_2/{z}/{x}/{y}.png",
        [-7.70335482, 54.95206041, -0.76245137, 60.82129362]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/25_inch/scotland_lauder_correction/{z}/{x}/{y}.png",
        [-2.85395585, 55.68362245, -2.73903007, 55.72905992]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/25_inch/scotland_banff_correction/{z}/{x}/{y}.png",
        [-3.2426417, 57.47443683, -2.95545797, 57.67962527]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/25_inch/elgin-banff/{z}/{x}/{y}.png",
        [-3.16224125, 57.53226004, -2.9570446, 57.68042367]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/25_inch/scotland_84241480_correction/{z}/{x}/{y}.png",
        [-2.52279394, 57.02603023, -2.47877771, 57.04292014]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/25_inch/82863069/{z}/{x}/{y}.png",
        [-2.68175009, 57.02603023, -2.47877771, 57.04323991]
      ),
    ],
  },
  {
    name: "OS 1:1,250 A,B,C ed., 1948-1973",
    provider: "Historical",
    tiles: [
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/1250_A_1/{z}/{x}/{y}.png",
        [-4.52145833, 53.03269091, -0.6169658, 55.15014003]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/maps/os/1250_B_1eng/{z}/{x}/{y}.png",
        [-5.31042527, 50.15430914, 1.76991147, 54.30536622]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/maps/os/1250_C/{x}/{y}.png",
        [-4.67745831, 50.35613867, 1.77028017, 57.48568236]
      ),
    ],
  },
  {
    name: "OS 1:2,500 A ed., 1948-1974",
    provider: "Historical",
    tiles: [
      createMoasaicRasterTile(
        "https://geo.nls.uk/maps/os/2500_A_3D/{z}/{x}/{y}.png",
        [-3.07788444, 52.58737526, -0.63211398, 54.52119755]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/2500_A_1D/{z}/{x}/{y}.png",
        [-4.75637146, 43.39645952, -0.57917747, 55.77199634]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/2500_A_1S/{z}/{x}/{y}.png",
        [-4.77185819, 52.57637574, -0.48507811, 55.78976758]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/2500_A_2D/{z}/{x}/{y}.png",
        [-4.70529602, 52.57647975, -0.45976258, 54.39661332]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/2500_A_3S/{z}/{x}/{y}.png",
        [-4.46864389, 50.1994126, 1.75389111, 54.38717294]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/2500_A_4S/{z}/{x}/{y}.png",
        [-4.46864389, 50.1994126, 1.75389111, 54.38717294]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata2/os/2500_A_6D/{z}/{x}/{y}.png",
        [-5.72160626, 50.0278053, 0.17117464, 54.36951796]
      ),
      createMoasaicRasterTile(
        "https://geo.nls.uk/mapdata3/os/2500_1974/{z}/{x}/{y}.png",
        [-6.39675402, 50.06581843, 1.69085942, 60.15224154]
      ),
    ],
  },

  createRasterLayer(
    "England and Wales - OS One Inch, 1945-47",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/os/newpopular/{z}/{x}/{y}.png",
    { maxNativeZoom: 16, bounds: createExtent(-5.86233307, 49.86363949, 1.85507906, 56.0194386) }
  ),

  createRasterLayer(
    "OS Six Inch, 1888-1913",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/os/6inchsecond/{z}/{x}/{y}.png",
    // { tileSize: 512 }
    { maxNativeZoom: 17, bounds: createExtent(-8.8, 49.8, 1.8, 60.9) }
  ),

  {
    name: "OS Six Inch, 1830s-1880s",
    provider: "Historical",
    tiles: [
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-anglesey/{z}/{x}/{y}.png",
        [-4.70822606, 53.10695252, -3.9587775, 53.44307029]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-bedfordshire/{z}/{x}/{y}.png",
        [-0.73860654, 51.80177393, -0.07928395, 52.36920579]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-berkshire/{z}/{x}/{y}.png",
        [-1.76448222, 51.33867346, -0.49661743, 51.75420135]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-brecknockshire/{z}/{x}/{y}.png",
        [-3.8330237, 51.72255696, -2.96463696, 52.31643523]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-buckinghamshire/{z}/{x}/{y}.png",
        [-1.20609259, 51.45345349, -0.3471565, 52.21354699]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-caernarvonshire/{z}/{x}/{y}.png",
        [-4.83772362, 52.72804067, -3.66902968, 53.35824836]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-cambridgeshire/{z}/{x}/{y}.png",
        [-0.30187833, 51.99682034, 0.57644998, 52.76697979]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-cardiganshire/{z}/{x}/{y}.png",
        [-4.74849006, 52.03529431, -3.59629922, 52.57721898]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-carmarthenshire/{z}/{x}/{y}.png",
        [-4.81319968, 51.63266739, -3.66565276, 52.14330879]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-cheshire/{z}/{x}/{y}.png",
        [-3.27902276, 52.91838627, -1.6621604, 53.58222096]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-cornwall/{z}/{x}/{y}.png",
        [-6.46682269, 49.85110618, -2.87995937, 51.27630402]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-cumberland/{z}/{x}/{y}.png",
        [-3.6527476, 54.14598623, -2.28687066, 55.20163183]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-denbighshire/{z}/{x}/{y}.png",
        [-3.98553436, 52.78318593, -2.81622748, 53.37273205]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-derbyshire/{z}/{x}/{y}.png",
        [-2.08215431, 52.6670721, -1.1871022, 53.5205922]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-devonshire/{z}/{x}/{y}.png",
        [-4.73106757, 50.18885425, -2.87995937, 51.27630402]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-dorset/{z}/{x}/{y}.png",
        [-3.08388331, 50.55380924, -1.75945685, 51.08972505]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-durham/{z}/{x}/{y}.png",
        [-2.35428232, 54.43164746, -1.1359461, 55.01871376]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-essex/{z}/{x}/{y}.png",
        [-0.07793774, 51.3921603, 1.35102788, 52.1039209]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-flintshire/{z}/{x}/{y}.png",
        [-3.55477297, 52.88839407, -2.67269474, 53.37357586]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-glamorgan/{z}/{x}/{y}.png",
        [-4.38964158, 51.34647321, -3.10634652, 51.82602336]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-gloucestershire/{z}/{x}/{y}.png",
        [-4.03961209, 51.33968922, -0.90964425, 53.15097261]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-hampshire/{z}/{x}/{y}.png",
        [-2.02544319, 50.53057919, -0.64068129, 51.40880981]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-herefordshire/{z}/{x}/{y}.png",
        [-3.26609347, 51.80490885, -2.25997751, 52.40271057]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-hertfordshire/{z}/{x}/{y}.png",
        [-0.76004989, 51.65690079, 0.27406867, 52.14164929]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-huntingdonshire/{z}/{x}/{y}.png",
        [-0.58163674, 52.17015726, 0.00970886, 52.59119801]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-isle-of-man/{z}/{x}/{y}.png",
        [-4.91410724, 53.99496767, -4.29020577, 54.47599762]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-kent/{z}/{x}/{y}.png",
        [-0.13230712, 50.87696793, 1.55494474, 51.52646281]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-lancashire/{z}/{x}/{y}.png",
        [-3.34953982, 53.27412979, -2.00245378, 54.43956121]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-leicestershire/{z}/{x}/{y}.png",
        [-1.56809267, 52.37842562, -0.6136741, 52.97169452]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-lincolnshire/{z}/{x}/{y}.png",
        [-0.99263845, 52.60340445, 0.40471046, 53.75179568]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-merionethshire/{z}/{x}/{y}.png",
        [-4.19546642, 52.53066827, -3.16650414, 53.06922163]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-middlesex/{z}/{x}/{y}.png",
        [-0.59606089, 51.3710704, 0.12691131, 51.73294955]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-monmouthshire/{z}/{x}/{y}.png",
        [-3.26759704, 51.46071009, -2.54967005, 51.99574592]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-montgomeryshire/{z}/{x}/{y}.png",
        [-3.90541173, 52.32955888, -2.9558615, 52.89505655]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-norfolk/{z}/{x}/{y}.png",
        [0.11971241, 52.34420634, 1.79045025, 53.00032255]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-northumberland/{z}/{x}/{y}.png",
        [-2.78342353, 54.75371509, -1.39774108, 55.80630644]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-nottinghamshire/{z}/{x}/{y}.png",
        [-1.35477585, 52.78362435, -0.68174336, 53.52166829]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-northamptonshire/{z}/{x}/{y}.png",
        [-1.3514868, 51.9447291, -0.11672131, 52.6799153]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-oxfordshire/{z}/{x}/{y}.png",
        [-1.76536786, 51.4558653, -0.91140587, 52.23582116]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-pembrokeshire/{z}/{x}/{y}.png",
        [-5.51250296, 51.58657409, -4.43501788, 52.15161019]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-radnorshire/{z}/{x}/{y}.png",
        [-3.69085467, 52.06838778, -2.95840753, 52.4324334]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-rutland/{z}/{x}/{y}.png",
        [-0.85430408, 52.5217949, -0.40172778, 52.76867135]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-shropshire/{z}/{x}/{y}.png",
        [-3.26525491, 52.296818, -2.16947522, 53.0085423]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-staffordshire/{z}/{x}/{y}.png",
        [-2.57204802, 52.37344222, -1.47397888, 53.23018604]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-somerset/{z}/{x}/{y}.png",
        [-3.91639737, 50.78463309, -2.16984416, 51.52456241]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-suffolk/{z}/{x}/{y}.png",
        [0.33816417, 51.91023272, 1.78874454, 52.62004453]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-surrey/{z}/{x}/{y}.png",
        [-0.9836601, 51.05286083, 0.14707134, 51.53026438]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-sussex/{z}/{x}/{y}.png",
        [-1.00226772, 50.68124861, 0.93989706, 51.15881807]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-westmorland/{z}/{x}/{y}.png",
        [-3.18096083, 54.16634273, -2.12158129, 54.75514155]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-warwickshire/{z}/{x}/{y}.png",
        [-1.98780445, 51.94370355, -1.18712985, 52.68189716]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-wiltshire/{z}/{x}/{y}.png",
        [-2.38703695, 50.90104518, -1.461146, 51.6658386]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-worcestershire/{z}/{x}/{y}.png",
        [-2.69647884, 51.9390618, -1.47071029, 52.53481539]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-yorkshire/{z}/{x}/{y}.png",
        [-2.64266454, 53.28575555, 0.17857727, 54.67954709]
      ),
      createMoasaicRasterTile("https://geo.nls.uk/mapdata3/os/6inchfirst/{z}/{x}/{y}.png", [-9.4, 54.5, -0.6, 60.9]),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/armagh/{z}/{x}/{y}.png",
        [-6.88722185, 54.03444277, -6.27049644, 54.55983812]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/antrim/{z}/{x}/{y}.png",
        [-6.71521842, 54.4535501, -5.63499458, 55.31740457]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/carlow/{z}/{x}/{y}.png",
        [-7.14525006, 52.44259432, -6.40398039, 52.96793958]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/cavan/{z}/{x}/{y}.png",
        [-8.08247162, 53.74951426, -6.72337934, 54.3331864]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/clare/{z}/{x}/{y}.png",
        [-9.97634456, 52.52512307, -8.37215496, 53.16989412]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/cork/{z}/{x}/{y}.png",
        [-10.23721339, 51.40258781, -7.81929155, 52.39230378]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/donegal/{z}/{x}/{y}.png",
        [-8.86956031, 54.41230082, -6.87321575, 55.39958579]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/down/{z}/{x}/{y}.png",
        [-6.46468889, 54.04899732, -5.39491299, 54.68997303]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/dublin/{z}/{x}/{y}.png",
        [-6.65901136, 53.14338206, -5.9109922, 53.66898623]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/fermanagh/{z}/{x}/{y}.png",
        [-8.28751533, 54.09351285, -7.06811009, 54.62031883]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/galway/{z}/{x}/{y}.png",
        [-10.29274273, 52.87309598, -7.92635358, 53.74453485]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/kerry/{z}/{x}/{y}.png",
        [-10.62453749, 51.67626547, -9.04399925, 52.60438703]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/kildare/{z}/{x}/{y}.png",
        [-7.17308146, 52.85188816, -6.42254689, 53.49248137]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/kilkenny/{z}/{x}/{y}.png",
        [-7.78553117, 52.21350084, -6.90492183, 52.91232217]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/kings/{z}/{x}/{y}.png",
        [-8.11690835, 52.83782615, -6.92864409, 53.42249048]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/leitrim/{z}/{x}/{y}.png",
        [-8.45559042, 53.78300798, -7.5430512, 54.48233796]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/limerick/{z}/{x}/{y}.png",
        [-9.42545827, 52.23847907, -8.11318636, 52.76406312]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/londonderry/{z}/{x}/{y}.png",
        [-7.43825416, 54.62410542, -6.3113286, 55.20839645]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/longford/{z}/{x}/{y}.png",
        [-8.08699165, 53.51329883, -7.32832021, 53.98212007]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/louth/{z}/{x}/{y}.png",
        [-6.76295704, 53.68407063, -6.00459453, 54.15208165]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/mayo/{z}/{x}/{y}.png",
        [-10.30994431, 53.46593536, -8.50781027, 54.39218708]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/meath/{z}/{x}/{y}.png",
        [-7.346449, 53.33916463, -6.15005874, 53.92278814]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/monaghan/{z}/{x}/{y}.png",
        [-7.37912292, 53.87863234, -6.47009911, 54.46233735]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/queens/{z}/{x}/{y}.png",
        [-7.78438045, 52.77995615, -6.89710022, 53.2498786]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/roscommon/{z}/{x}/{y}.png",
        [-8.91423108, 53.25492851, -7.86231727, 54.12582044]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/sligo/{z}/{x}/{y}.png",
        [-9.19996084, 53.89396263, -8.13782028, 54.4772467]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/tipperary/{z}/{x}/{y}.png",
        [-8.48746661, 52.19524394, -7.31668777, 53.18048005]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/tyrone/{z}/{x}/{y}.png",
        [-7.94035638, 54.28594042, -6.40886323, 54.98373208]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/waterford/{z}/{x}/{y}.png",
        [-8.23646436, 51.89678261, -6.93777915, 52.36475675]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/westmeath/{z}/{x}/{y}.png",
        [-7.98677226, 53.27353536, -6.94110002, 53.79896842]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/wexford/{z}/{x}/{y}.png",
        [-7.02966759, 52.09140757, -6.14932737, 52.84531587]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/os/wicklow/{z}/{x}/{y}.png",
        [-6.86900925, 52.67576062, -5.98114202, 53.25834947]
      ),
    ],
  },

  {
    name: "OS 1:1,250 Air Photos, 1944-50",
    provider: "Historical",
    tiles: [
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/air-photos-1250/{z}/{x}/{y}.png",
        [-4.20430923, 50.36009731, 1.76944787, 54.93853112]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/air-photos-1250-238225828/{z}/{x}/{y}.png",
        [-0.23399955, 51.3965834, -0.22526456, 51.40280745]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/air-photos-1250-238223269/{z}/{x}/{y}.png",
        [1.7154172, 52.46626715, 1.72436262, 52.47266775]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/air-photos-1250-238418479/{z}/{x}/{y}.png",
        [-0.14170106, 51.36818461, -0.13291096, 51.37443941]
      ),
    ],
  },

  {
    name: "OS Air Photos 1:10,560, 1944-50",
    provider: "Historical",
    tiles: [
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/air-photo/{z}/{x}/{y}.png",
        [-5.20430923, 50.36009731, -1.99884319, 57.52642213]
      ),
      createMoasaicRasterTile(
        "https://mapseries-tilesets.s3.amazonaws.com/air-photos-10560/{z}/{x}/{y}.png",
        [-4.0317754, 50.55681071, 1.45667108, 53.13853682]
      ),
    ],
  },

  createRasterLayer(
    "OS 1:1m to 1:63K, 1920s-1940s",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/api/nls/{z}/{x}/{y}.jpg",
    // { tileSize: 512 }
    { maxNativeZoom: 14, bounds: createExtent(-8.8, 49.8, 1.77, 60.4) }
  ),

  createRasterLayer(
    "OS 10 mile, Admin Areas, 1956",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/ten_mile/admin/{z}/{x}/{y}.png",
    { maxNativeZoom: 12, bounds: createExtent(-8.4, 49.8, 1.9, 60.4) }
  ),

  createRasterLayer(
    "2nd Land Utilization Svy., 1:10k 1960s",
    "Historical",
    "https://geo.nls.uk/mapdata2/lus_10k/{z}/{x}/{y}.png",
    {
      maxNativeZoom: 16,
      bounds: createExtent(-6.39208978, 49.87118905, 1.85031835, 55.84336116),
    }
  ),

  createRasterLayer(
    "Geology One Inch, 1940s-1955",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/geological/oneinch2025/{z}/{x}/{y}.png",
    { bounds: createExtent(-6.88374075, 49.92820882, -0.15597465, 57.90876496) }
  ),

  createRasterLayer(
    "35.Scapa Flow North, 1944",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/ad_chart_2/101942045/{z}/{x}/{y}.png",
    { bounds: createExtent(-3.3627, 58.777, -2.8122, 58.9693) }
  ),
  createRasterLayer(
    "Bartholomew Half Inch 1897-1907",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/bartholomew_great_britain/{z}/{x}/{y}.png",
    {
      maxNativeZoom: 15,
      bounds: createExtent(-7.68, 49.8, 1.77, 60.9),
    }
  ),
  createRasterLayer(
    "OS One Inch, 1919-1926 (Regular)",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/os/popular-england/{z}/{x}/{y}.png",
    { maxNativeZoom: 15, bounds: createExtent(-6.50973168, 49.85249746, 1.87739224, 55.86222614) }
  ),
  createRasterLayer(
    "Bartholomew Half Inch 1940-1947",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/bartholomew/great_britain_1940s/{z}/{x}/{y}.png",
    {
      maxNativeZoom: 14,
      bounds: createExtent(-8.74012572, 49.80324789, 1.91213886, 60.86994795),
    }
  ),

  createRasterLayer(
    "Bartholomew World, 1881",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/bartholomew-world/{z}/{x}/{y}.png",
    { maxNativeZoom: 7, bounds: createExtent(-170.6005327, -60.5357152, 180, 78.16358382) }
  ),

  createRasterLayer(
    "Arrowsmith World, 1790",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/mapdata3/100611144/{z}/{x}/{y}.png",
    { maxNativeZoom: 8, bounds: createExtent(-180, -72.483427, 180, 82.09906) }
  ),

  createRasterLayer(
    "Times Survey Atlas, 1920",
    "Historical",
    "https://mapseries-tilesets.s3.amazonaws.com/tsa/layer_05/{z}/{x}/{y}.png",
    { maxNativeZoom: 12 }
  ),
];

export const OVERLAYS: Record<string, Overlay> = {
  Gridlines: { minZoom: 6, component: GridlinesLayer },
  "Contour Lines": {
    minZoom: 6,
    component: () => (
      <MapLibreLayer
        url="https://map-tiles.hz-nbg1.destructuring-bind.org/styles/uk_contours/style.json"
        pane="overlayPane"
        zIndex={650}
        opacity={0.5}
      />
    ),
  },
  "GPS Routes": { minZoom: 10, component: GpsRoutesLayer },
  Geograph: { minZoom: 16, component: GeographLayer },
  "GeoDS POI": { minZoom: 14, component: GeodsPointsOfInterestLayer },
  Geonames: { minZoom: 14, component: GeonamesLayer },
  "Company Data": { minZoom: 16, component: CompanyDataLayer },
  Postcodes: { minZoom: 11, component: PostcodePolygonsLayer },
  "Street Manager": { minZoom: 15, component: StreetManagerLayer },
  "Fuel Prices": { minZoom: 10, component: FuelPricesLayer },
  "Next Departures": { minZoom: 15, component: NextDeparturesLayer },
  "Street Level Crime": { minZoom: 13, component: StreetLevelCrimeLayer },
  "Waymarked Hiking Trails": {
    minZoom: 6,
    component: () => (
      <TileLayer url="https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png" pane="overlayPane" zIndex={650} />
    ),
  },
  "Waymarked Cycling Trails": {
    minZoom: 6,
    component: () => (
      <TileLayer url="https://tile.waymarkedtrails.org/cycling/{z}/{x}/{y}.png" pane="overlayPane" zIndex={650} />
    ),
  },
  "Waymarked MTB Trails": {
    minZoom: 6,
    component: () => (
      <TileLayer url="https://tile.waymarkedtrails.org/mtb/{z}/{x}/{y}.png" pane="overlayPane" zIndex={650} />
    ),
  },
  "Positron Labels": {
    minZoom: 6,
    component: () => (
      <TileLayer
        url={`https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`}
        pane="overlayPane"
        zIndex={655}
      />
    ),
  },

  "Dark Matter Labels": {
    minZoom: 6,
    component: () => (
      <TileLayer
        url={`https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`}
        pane="overlayPane"
        zIndex={655}
      />
    ),
  },

  "Stadia Stamen Toner Lines": {
    minZoom: 6,
    component: () => (
      <TileLayer
        url="https://tiles-eu.stadiamaps.com/tiles/stamen_toner_lines/{z}/{x}/{y}{r}.png"
        pane="overlayPane"
        zIndex={650}
        referrerPolicy="origin-when-cross-origin"
      />
    ),
  },

  "Stadia Stamen Toner Labels": {
    minZoom: 6,
    component: () => (
      <TileLayer
        url="https://tiles-eu.stadiamaps.com/tiles/stamen_toner_labels/{z}/{x}/{y}{r}.png"
        pane="overlayPane"
        zIndex={655}
        referrerPolicy="origin-when-cross-origin"
      />
    ),
  },

  "NASA (GIBS) Snow Cover": {
    minZoom: 6,
    component: () => (
      // https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?width=392&height=827&bbox=-171077.81664331246%2C7163686.040024497%2C-170609.6398451053%2C7164673.749749286&crs=EPSG%3A3857&format=image%2Fpng&request=GetMap&service=WMS&styles=&transparent=TRUE&version=1.3.0&layers=MODIS_Aqua_L3_NDSI_Snow_Cover_Daily%2CMODIS_Aqua_L3_Snow_Cover_Monthly_Average_Pct%2CMODIS_Aqua_NDSI_Snow_Cover%2CMODIS_Terra_L3_NDSI_Snow_Cover_Daily%2CMODIS_Terra_L3_Snow_Cover_Monthly_Average_Pct%2CMODIS_Terra_NDSI_Snow_Cover&time=1948-01-01T00%3A00%3A00Z%2F1955-10-09T19%3A12%3A00Z
      <TileLayer
        url="https://map1.vis.earthdata.nasa.gov/wmts-webmerc/MODIS_Terra_NDSI_Snow_Cover/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png"
        maxNativeZoom={8}
        pane="overlayPane"
        zIndex={650}
      />
    ),
  },

  "Light Pollution / Dark Skies, 2016": {
    minZoom: 6,
    component: () => (
      <TileLayer
        url="https://mapseries-tilesets.s3.amazonaws.com/light-pollution/{z}/{x}/{y}.png"
        maxNativeZoom={9}
        opacity={0.6}
        zIndex={650}
      />
    ),
  },

  "TomTom Traffic Flow": {
    minZoom: 6,
    component: () => (
      <TileLayer
        url={`https://api.tomtom.com/traffic/map/4/tile/flow/relative/{z}/{x}/{y}.png?key=${TOMTOM_API_KEY}&tileSize=512&thickness=5`}
        pane="overlayPane"
        zIndex={650}
        referrerPolicy="origin-when-cross-origin"
      />
    ),
  },

  "MetOffice Rain Forecast": {
    minZoom: 6,
    component: () => (
      <WeatherLayer
        url="https://api.hz-nbg1.destructuring-bind.org/v1/metoffice/datahub/total_precipitation_rate/{y}/{m}/{d}/{h}.webp"
        zIndex={660}
        scale={<Scale label="Rain (mm/h):" values={RAIN_RATE_SCALE} />}
      />
    ),
  },
  "MetOffice Cloud Cover": {
    minZoom: 6,
    component: () => (
      <WeatherLayer
        url="https://api.hz-nbg1.destructuring-bind.org/v1/metoffice/datahub/cloud_amount_total/{y}/{m}/{d}/{h}.webp"
        zIndex={659}
        opacity={0.8}
        scale={
          <Scale
            label="Cloud Cover (%):"
            width={30}
            values={[
              { color: "#00000000", value: "0" },
              { color: "#FFFFFF40", value: "25" },
              { color: "#FFFFFF80", value: "50" },
              { color: "#FFFFFF8B", value: "75" },
              { color: "#FFFFFF", value: "100" },
            ]}
          />
        }
      />
    ),
  },
  "DEFRA Flood Risk": {
    minZoom: 6,
    component: () => (
      <WMSTileLayer
        url="https://api.agrimetrics.co.uk/geoservices/datasets/f3d63ec5-a21a-49fb-803a-0fa0fb7238b6/wms"
        params={{
          service: "WMS",
          version: "1.1.1",
          request: "GetMap",
          width: 256,
          height: 256,
          layers: "Flood_Risk_Areas",
          format: "image/png",
          transparent: true,
        }}
        pane="overlayPane"
        zIndex={650}
      />
    ),
  },
};

export const baseLayers = createListCollection({
  items: BASE_LAYERS,
  groupBy: (item) => item.provider,
  itemToString: (item) => item.name,
  itemToValue: (item) => `${item.provider} / ${item.name}`,
});

export function isHighDefinitionTileSet(tile: Tile) {
  return tile.type === "vector" || tile.url.includes("@2x") || tile.url.includes("{r}");
}
