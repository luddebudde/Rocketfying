import { worldScale } from "../world";
import { createPlanet, origo, Planet, Vec2 } from "./objects/createPlanet";
import { createSolarSystem, ProtoPlanet } from "./createSolarSystem";
import {
  Blackhole,
  createBlackhole,
  ProtoBlackhole,
} from "./objects/createBlackhole";
import { Sun } from "./objects/createSun";
import { player } from "./createPlayer";
import { masses } from "../masses";

export type Galaxy = {
  blackhole: Blackhole;
  solarSystems: Sun[];
  planets: Planet[];
};

export const generateGalaxy = async () => {
  const galaxy: Galaxy = {
    blackhole: {} as Blackhole,
    solarSystems: [],
    planets: [],
  };

  const blackholeMass = masses.blackhole;
  // const blackHoleSize = 100000 * worldScale;
  // const blackHoleSize = 1 * worldScale;

  const protoBlackhole: ProtoBlackhole = {
    type: "blackhole",
    name: "8Pu-09-04Au",
    x: 25000,
    y: 25000,
    radius: Math.pow(blackholeMass, 1 / 3),
    mass: blackholeMass,
    vel: origo(),
    primaryBody: galaxy.blackhole,
    color: "grey",

    galaxy: galaxy,
  };

  console.log(protoBlackhole.mass);

  // 500000, 500000 <= Mass and size

  createBlackhole(protoBlackhole);
  // galaxy.blackhole = createBlackhole(protoBlackhole);

  const randomSolarSystemCount = 3;
  // const randomSolarSystemCount = 10;
  for (let i = 0; i < randomSolarSystemCount; i++) {
    const distanceOut =
      Math.random() * protoBlackhole.radius * 3 + protoBlackhole.radius * 45;
    const angle = Math.random() * 2 * Math.PI;
    const relPos: Vec2 = {
      x: Math.cos(angle) * distanceOut,
      y: Math.sin(angle) * distanceOut,
    };
    await createSolarSystem(relPos, galaxy);

    player.x = relPos.x + 10000;
    player.y = relPos.y + 10000;

    // player.vel =
  }
};
