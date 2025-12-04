// // import { Graphics } from "pixi.js";
// // import { Blackhole } from "./worldGeneration/objects/createBlackhole";
// // import { Planet } from "./worldGeneration/objects/createPlanet";
// // import { Sun } from "./worldGeneration/objects/createSun";
// // import { worldContainer } from "./createSprite";
// // import { player } from "./worldGeneration/createPlayer";
// // import { app } from "./app";

import { Graphics } from "pixi.js";
import { calculateGravity } from "./math/calculateGravity";
import { World } from "./world";
import { Player } from "./worldGeneration/createPlayer";
import { origo, Planet, Vec2 } from "./worldGeneration/objects/createPlanet";
import { app } from "./app";
import * as PIXI from "pixi.js";
import { add, divVar, multVar, sub } from "./math/vec";
import { worldContainer } from "./createSprite";
import { GameObject } from "./changeWorldObject";
import {
  doCirclesOverlap,
  doesPlanetCollideWithAny,
} from "./math/doCirclesOverlapp";

// import { Graphics } from "pixi.js";
// import { app } from "./app";

// // export const drawOrbit = (planet: Planet) => {
// //   const g = new Graphics();

// //   g.stroke({
// //     width: 1220,
// //     color: 0xff0000,
// //   });

// //   const a = 30000;
// //   const b = 180;
// //   const rot = Math.PI / 6;

// //   const cx = planet.homeSystem.sun.x;
// //   const cy = planet.homeSystem.sun.y;

// //   const segments = 120;

// //   let t = 0;

// //   g.moveTo(
// //     cx + a * Math.cos(t) * Math.cos(rot) - b * Math.sin(t) * Math.sin(rot),
// //     cy + a * Math.cos(t) * Math.sin(rot) + b * Math.sin(t) * Math.cos(rot)
// //   );

// //   for (let i = 1; i <= segments; i++) {
// //     t = (i / segments) * Math.PI * 2;

// //     const x =
// //       cx + a * Math.cos(t) * Math.cos(rot) - b * Math.sin(t) * Math.sin(rot);
// //     const y =
// //       cy + a * Math.cos(t) * Math.sin(rot) + b * Math.sin(t) * Math.cos(rot);

// //     g.lineTo(x, y);
// //     // console.log(x, y);
// //   }

// //   g.closePath(); // krävs ofta i v8

// //   worldContainer.addChild(g);
// // };

// const trailGraphics = new Graphics();
// app.stage.addChild(trailGraphics);

// export function drawTrail(trail: OrbitalTrail) {
//   trailGraphics.clear();
//   trailGraphics.lineStyle(2, 0xffffff, 0.7); // vitt spår

//   if (trail.positions.length === 0) return;

//   trailGraphics.moveTo(trail.positions[0].x, trail.positions[0].y);
//   for (let i = 1; i < trail.positions.length; i++) {
//     trailGraphics.lineTo(trail.positions[i].x, trail.positions[i].y);
//   }
// }

interface OrbitalTrail {
  positions: Vec2[];
  maxLength: number;
}

const playerTrail: OrbitalTrail = { positions: [], maxLength: 200 };

function cloneObject(p: GameObject) {
  return {
    ...p,
    x: p.x,
    y: p.y,
    break: false,
    vel: { x: p.vel.x, y: p.vel.y },
  };
}

// let graphics = new Graphics()
// .moveTo(0, 0)
// .lineTo(100, 100)
// .stroke({ color: 0xff0000, pixelLine: true });

// Add it to the stage
// app.stage.addChild(graphics);

// Even if we scale the Graphics object, the line remains 1 pixel wide
// graphics.scale.set(2);
// const trailGraphics = new Graphics();
// trailGraphics.lineStyle(2, 0x00ff00, 0.8);
export const lineContainer = new PIXI.Container();
app.stage.addChild(lineContainer);
const futureTrailGraphics = new Graphics()
  .moveTo(0, 0)
  .lineTo(100, 100)
  .stroke({ color: 0xff0000, pixelLine: true });
// futureTrailGraphics.lineStyle(2, 0x00ff00, 0.8);
// worldContainer.addChild(trailGraphics);
// app.stage.addChild(futureTrailGraphics);
lineContainer.addChild(futureTrailGraphics);

export const drawOrbit = (
  GForce: number,
  worldObjectArray: GameObject[],
  player: Player
) => {
  // const futurePlayer = cloneObject(player);

  // const timeStep = 1050; // sekunder per steg
  // const steps = 10000; // hur många punkter du vill rita
  const timeStep = 9; // sekunder per steg
  const steps = 100; // hur många punkter du vill rita

  // playerTrail.positions.push({ x: player.x, y: player.y });

  const futurePlanets: Planet[] = worldObjectArray.map(cloneObject);

  // console.log(futurePlanets);

  const futurePositions: Vec2[][] = worldObjectArray.map((planet) => {
    return [];
  });

  // console.log(planets);

  for (let i = 0; i < steps; i++) {
    futurePlanets.forEach((currentPlanet, index) => {
      if (currentPlanet.break) {
        return;
      }
      futurePlanets.forEach((gravPlanet) => {
        if (currentPlanet.type === gravPlanet.type) {
          return;
        }
        const gravityForce = calculateGravity(
          GForce,
          currentPlanet,
          gravPlanet
        );

        const acceleration = divVar(
          multVar(gravityForce, timeStep),
          currentPlanet.mass
        );

        // console.log(currentPlanet.type, gravPlanet.type, gravityForce);

        const deltaV = acceleration;
        currentPlanet.vel.x += deltaV.x;
        currentPlanet.vel.y += deltaV.y;
      });

      // console.log(currentPlanet);
      // console.log(currentPlanet.homeSystem);

      // console.log(currentPlanet.homeSystem);

      const sun = futurePlanets.find(
        (p) => p.name === (currentPlanet.homeSystem?.sun?.name ?? "")
      );
      // console.log(currentPlanet.homeSystem, currentPlanet);
      // console.log(sun);

      // console.log(futurePlanets);
      const currentSunVel = sun ? sun.vel : origo();
      // if (currentSunVel === origo()) {
      //   console.log(currentPlanet);
      // }
      // console.log(sun);

      currentPlanet.x += (currentPlanet.vel.x - currentSunVel.x) * timeStep;
      currentPlanet.y += (currentPlanet.vel.y - currentSunVel.y) * timeStep;

      if (doesPlanetCollideWithAny(currentPlanet, futurePlanets)) {
        currentPlanet.break = true;
        futurePositions[index].unshift({
          x: (currentPlanet.x - player.x) * worldContainer.scale.x,
          y: (currentPlanet.y - player.y) * worldContainer.scale.y,
        });
        return;
      }

      futurePositions[index].unshift({
        x: (currentPlanet.x - player.x) * worldContainer.scale.x,
        y: (currentPlanet.y - player.y) * worldContainer.scale.y,
      });
    });
  }

  // console.log(worldContainer.children);

  // console.log(worldContainer.scale);

  // console.log("drawing");
  futureTrailGraphics.clear();
  // futureTrailGraphics.setStrokeStyle({
  //   width: 200,
  //   color: 0xff0000,
  //   alpha: 1.0,
  // });

  // console.log(sub(futurePositions[0], player));

  // console.log(futurePositions[0]);

  // console.log(worldContainer.children);
  const screenCenter = {
    x: app.renderer.width / 2,
    y: app.renderer.height / 2,
  };
  // console.log(futurePositions);

  // console.log(futurePositions);

  futurePositions.forEach((positionArray: Vec2[]) => {
    futureTrailGraphics.moveTo(
      positionArray[0].x + screenCenter.x,
      positionArray[0].y + screenCenter.y
    );
    for (let i = 1; i < positionArray.length; i++) {
      futureTrailGraphics.lineTo(
        positionArray[i].x + screenCenter.x,
        positionArray[i].y + screenCenter.y
      );
    }
    futureTrailGraphics.stroke({ width: 10, color: 0xff0000, alpha: 1 });
  });
};

// const trailGraphics = new Graphics();

// function drawTrail(trail: OrbitalTrail) {
//   trailGraphics.clear();
//   trailGraphics.lineStyle(2, 0xffffff, 0.7); // vitt spår

//   if (trail.positions.length === 0) return;

//   trailGraphics.moveTo(trail.positions[0].x, trail.positions[0].y);
//   for (let i = 1; i < trail.positions.length; i++) {
//     trailGraphics.lineTo(trail.positions[i].x, trail.positions[i].y);
//   }
// }
