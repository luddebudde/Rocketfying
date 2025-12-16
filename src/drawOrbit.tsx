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
  const timeStep = 9;
  const steps = 100;

  const futurePlanets: Planet[] = worldObjectArray.map(cloneObject);

  const futurePositions: Vec2[][] = worldObjectArray.map((planet) => {
    return [];
  });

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

        const deltaV = acceleration;
        currentPlanet.vel.x += deltaV.x;
        currentPlanet.vel.y += deltaV.y;
      });

      let sunDist = origo();

      // // if (currentSunName !== "") {
      const currentSunName = currentPlanet.homeSystem?.sun?.name ?? "";
      const currentSun =
        worldObjectArray.find((p) => p.name === currentSunName) ?? origo();

      const futureSun =
        futurePlanets.find((p) => p.name === currentSunName) ?? origo();
      // if (currentSunName === "") {
      //   console.log(futureSun, currentPlanet);
      // }

      sunDist = sub(
        { x: currentSun.x, y: currentSun.y },
        { x: futureSun.x, y: futureSun.y }
      );

      // const currentSunName = currentPlanet.homeSystem?.sun?.name ?? "";
      // const currentSun =
      //   worldObjectArray.find((p) => p.name === currentSunName) ?? origo();

      // const futureSun =
      //   futurePlanets.find((p) => p.name === currentSunName) ?? origo();

      const futureRelativePos = sub(currentPlanet, futureSun);
      const futureDist = sub(currentPlanet, futureSun);

      currentPlanet.x += currentPlanet.vel.x * timeStep;
      currentPlanet.y += currentPlanet.vel.y * timeStep;

      if (doesPlanetCollideWithAny(currentPlanet, futurePlanets)) {
        currentPlanet.break = true;
        futurePositions[index].unshift({
          x:
            (currentPlanet.x - player.x - sunDist.x - futureDist.x) *
            worldContainer.scale.x,
          y:
            (currentPlanet.y - player.y - sunDist.y - futureDist.y) *
            worldContainer.scale.y,
        });
        // futurePositions[index].unshift({
        //   x: (currentSun.x - player.x + futureDist.x) * worldContainer.scale.x,
        //   y: (currentSun.y - player.y + futureDist.y) * worldContainer.scale.y,
        // });
        return;
      }

      // futurePositions[index].unshift({
      //   x: (currentPlanet.x - player.x - sunDist.x) * worldContainer.scale.x,
      //   y: (currentPlanet.y - player.y - sunDist.y) * worldContainer.scale.y,
      // });
      futurePositions[index].unshift({
        x:
          (futureRelativePos.x - player.x - sunDist.x) * worldContainer.scale.x,
        y:
          (futureRelativePos.y - player.y - sunDist.y) * worldContainer.scale.y,
      });
      // futurePositions[index].unshift({
      //   x: (currentSun.x - player.x) * worldContainer.scale.x,
      //   y: (currentSun.y - player.y) * worldContainer.scale.y,
      // });
    });
  }

  futureTrailGraphics.clear();
  const screenCenter = {
    x: app.renderer.width / 2,
    y: app.renderer.height / 2,
  };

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
