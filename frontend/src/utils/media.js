import heroVillaImg from "../assets/images/hero-villa.jpg";
import villaCourtyardImg from "../assets/images/villa-courtyard.jpg";
import storyThresholdImg from "../assets/images/story-threshold.jpg";
import storyProportionImg from "../assets/images/story-proportion.jpg";
import storyMaterialImg from "../assets/images/story-material.jpg";
import communityEstatesImg from "../assets/images/community-estates.jpg";
import floorplanAtelierImg from "../assets/images/floorplan-atelier.jpg";
import cantileverGlassImg from "../assets/images/cantilever-glass-pavilion.jpg";
import reflectionTerraceImg from "../assets/images/reflection-terrace-dusk.jpg";
import colonnadeWaterImg from "../assets/images/colonnade-water-court.jpg";
import travertineStairImg from "../assets/images/travertine-stair-gallery.jpg";
import concreteGardenImg from "../assets/images/concrete-garden-portal.jpg";
import hillsideStoneImg from "../assets/images/hillside-stone-villas.jpg";

export const ARCH_IMAGES = {
  heroVilla: heroVillaImg,
  villaCourtyard: villaCourtyardImg,
  storyThreshold: storyThresholdImg,
  storyProportion: storyProportionImg,
  storyMaterial: storyMaterialImg,
  communityEstates: communityEstatesImg,
  floorplanAtelier: floorplanAtelierImg,
  cantileverGlass: cantileverGlassImg,
  reflectionTerrace: reflectionTerraceImg,
  colonnadeWater: colonnadeWaterImg,
  travertineStair: travertineStairImg,
  concreteGarden: concreteGardenImg,
  hillsideStone: hillsideStoneImg,
};

export function resolveMediaUrl(url, fallback = villaCourtyardImg) {
  if (!url) return fallback;
  return url;
}
