import { Assets, Container, Sprite, Texture } from "pixi.js";
import { GForce, world } from "../../world";
import { app } from "../../app";

import { createSprite } from "../../createSprite";
import { findElement } from "../../findElement";
import { ProtoPlanet, SolarSystem } from "../createSolarSystem";
import { createWorldObject } from "../createWorldObject";
import { add } from "../../math/vec";
import { calculateOrbitSpeed } from "../../math/calculateOrbitSpeed";
import { Galaxy } from "../generateGalaxy";
import { Blackhole } from "./createBlackhole";
import { Sun } from "./createSun";
import { randomColor } from "../../randomColor";

export type Planet = {
  type: "planet";
  id: string;
  x: number;
  y: number;
  vel: Vec2;
  // width: number;
  // height: number;
  mass: number;
  radius: number;
  rotation: number;
  homeSystem: SolarSystem;
  primaryBody: Sun;

  sprite: Sprite;
};

export function randomLetters(len: number) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export type Vec2 = {
  x: number;
  y: number;
};

export const origo = (): Vec2 => {
  return { x: 0, y: 0 };
};

export const createPlanet = async (
  protoPlanet: ProtoPlanet,
  spriteName: string,
  sun: Pick<Sun, "x" | "y" | "mass" | "vel">,
  galaxy: Galaxy
) => {
  const sprites = [
    ["earth", "/planet.png"],
    ["sun", "/sun.png"],
    ["blackhole", "/blackhole.png"],
  ];

  const rotation = Math.random() * Math.PI * 2;
  const sprite: Sprite = await createSprite(
    findElement(sprites, spriteName)[1],
    { x: protoPlanet.x, y: protoPlanet.y },
    protoPlanet.radius * 2,
    protoPlanet.radius * 2,
    rotation
  );

  const planet: Planet = {
    ...protoPlanet,
    id: randomLetters(15),
    type: "planet",
    vel: origo(),
    rotation: rotation,
    homeSystem: protoPlanet.homeSystem,
    primaryBody: protoPlanet.homeSystem.sun,
    color: randomColor(),

    sprite: sprite,
  };

  // console.log(protoPlanet.x, protoPlanet.y, sun.x, sun.y, sun.vel);
  // console.log(sun);

  // console.log(galaxy);

  planet.vel = add(calculateOrbitSpeed(GForce, planet, sun), sun.vel);

  // console.log(planet.homeSystem);

  // planet.vel = sunOrbit;

  // console.log(planet);

  protoPlanet.homeSystem.planets.push(planet);

  createWorldObject(planet);
  world.planets.push(planet);

  // console.log(protoPlanet.homeSystem);
};
