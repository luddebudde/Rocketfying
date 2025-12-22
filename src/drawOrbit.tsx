import { Graphics } from "pixi.js";
import { calculateGravity } from "./math/calculateGravity";
import { World } from "./world";
import { Player } from "./worldGeneration/createPlayer";
import { origo, Planet, Vec2 } from "./worldGeneration/objects/createPlanet";
import { app } from "./app";
import * as PIXI from "pixi.js";
import { add, divVar, lengthVec, multVar, sub } from "./math/vec";
import { worldContainer } from "./createSprite";
import { GameObject } from "./changeWorldObject";
import {
  doCirclesOverlap,
  doesPlanetCollideWithAny,
} from "./math/doCirclesOverlapp";

function cloneObject(p: GameObject) {
  return {
    // ...p,
    mass: p.mass,
    type: p.type,
    radius: p.radius,
    color: p.color,
    id: p.id,
    x: p.x,
    y: p.y,
    break: false,
    vel: { x: p.vel.x, y: p.vel.y },
  };
}

let frameCount = 0;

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
  const timeStep = 15;
  const steps = 100;

  const futurePlanets = worldObjectArray.map(cloneObject);

  if (frameCount <= 1) {
    console.log("futureplanets", futurePlanets);
  }
  frameCount++;

  type Prediction = {
    points: Vec2[];
    color: string;
    primaryBody:
      | undefined
      | {
          id: string;
          pos: Vec2;
        };
  };

  const predictions = futurePlanets.reduce<Record<string, Prediction>>(
    (acc, planet) => {
      const primaryResult = futurePlanets.reduce<
        undefined | { id: string; force: number; pos: Vec2 }
      >((acc, otherPlanet) => {
        if (planet === otherPlanet) {
          return acc;
        }
        const force = lengthVec(calculateGravity(GForce, planet, otherPlanet));
        if (acc === undefined || acc.force < force) {
          return {
            force: force,
            id: otherPlanet.id,
            pos: { x: otherPlanet.x, y: otherPlanet.y },
          };
        }
        return acc;
      }, undefined);

      acc[planet.id] = {
        points: [],
        primaryBody: primaryResult,
        color: planet.color,
      };
      return acc;
    },
    {}
  );

  // console.log(predictions);

  for (let i = 0; i < steps; i++) {
    futurePlanets.forEach((currentPlanet) => {
      if (doesPlanetCollideWithAny(currentPlanet, futurePlanets)) {
        currentPlanet.break = true;
        predictions[currentPlanet.id].points.push({
          x: currentPlanet.x,
          y: currentPlanet.y,
        });

        return;
      }

      predictions[currentPlanet.id].points.push({
        x: currentPlanet.x,
        y: currentPlanet.y,
      });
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

        const acceleration = divVar(gravityForce, currentPlanet.mass);

        const deltaV = multVar(acceleration, timeStep);
        currentPlanet.vel.x += deltaV.x;
        currentPlanet.vel.y += deltaV.y;
      });

      currentPlanet.x += currentPlanet.vel.x * timeStep;
      currentPlanet.y += currentPlanet.vel.y * timeStep;
    });
  }

  const drawData = Object.values(predictions).map((prediction) => {
    return {
      points: prediction.points.map((point, pointIndex) => {
        if (prediction.primaryBody === undefined) {
          return point;
        }

        // return point;

        const primaryBodyPos =
          predictions[prediction.primaryBody.id].points[pointIndex];
        const primaryBodyDelta = sub(
          primaryBodyPos,
          prediction.primaryBody.pos
        );

        if (pointIndex === 0) {
          // console.log(
          //   "primary",
          //   primaryBodyPos,
          //   prediction.primaryBody.pos,
          //   primaryBodyDelta,
          //   prediction.color
          // );
        }
        const adjustedPos = sub(point, primaryBodyDelta);
        return adjustedPos;
      }),
      color: prediction.color,
    };
  });

  // console.log(drawData);

  futureTrailGraphics.clear();
  const screenCenter = {
    x: app.renderer.width / 2,
    y: app.renderer.height / 2,
  };

  drawData.forEach((planetDrawData, index) => {
    futureTrailGraphics.moveTo(
      (planetDrawData.points[0].x - player.x) * worldContainer.scale.x +
        screenCenter.x,
      (planetDrawData.points[0].y - player.y) * worldContainer.scale.y +
        screenCenter.y
    );
    for (let i = 1; i < planetDrawData.points.length; i++) {
      const alpha = (1 - i / planetDrawData.points.length) * 0.5;
      futureTrailGraphics
        .setStrokeStyle({
          width: 5,
          color: planetDrawData.color,
          alpha: alpha,
        })
        .lineTo(
          (planetDrawData.points[i].x - player.x) * worldContainer.scale.x +
            screenCenter.x,
          (planetDrawData.points[i].y - player.y) * worldContainer.scale.y +
            screenCenter.y
        )
        .stroke();
    }
    // futureTrailGraphics.stroke({
    //   width: 5,
    //   color: planetDrawData.color,
    //   alpha: 0.5,
    // });
  });
};
