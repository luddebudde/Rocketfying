import { GameObject } from "../changeWorldObject";
import { dot, sub } from "./vec";

export const doCirclesOverlap = (obj1: GameObject, obj2: GameObject) => {
  const obj1Pos = { x: obj1.x, y: obj1.y };
  const obj2Pos = { x: obj2.x, y: obj2.y };

  const minDist = obj1.radius + obj2.radius;
  const r = sub(obj1Pos, obj2Pos);
  return dot(r, r) <= minDist ** 2;
};

export const doesPlanetCollideWithAny = (
  object: GameObject,
  array: GameObject[]
) => {
  for (const other of array) {
    if (other === object) continue;
    if (doCirclesOverlap(object, other)) return true;
  }
  return false;
};
