import { Box, Material } from './sequence';
import { Vector } from './rig';

export const beam = (from: Vector, to: Vector, thickness: number, width = thickness, material: Material = 'metal'): Box => ({
  kind: 'box', from, to, thickness, width, material,
});

export function platform(x: number, height: number, depth: number, width: number, material: Material = 'pad'): Box {
  return beam([x - depth / 2, -height / 2, 0], [x + depth / 2, -height / 2, 0], height, width, material);
}

export function bench(back: Vector, hip: Vector, front: Vector, width = 32): Box[] {
  return [
    beam(back, hip, 7, width, 'pad'),
    beam(hip, front, 7, width, 'pad'),
    beam([hip[0], hip[1] + 4, 0], [hip[0], 0, 0], 7),
    beam([front[0] - 8, front[1] + 3, 0], [front[0] - 8, 0, 0], 7),
    beam([hip[0], -3, -23], [hip[0], -3, 23], 5),
  ];
}

export function tower(anchor: Vector): Box[] {
  const [x, y, z] = anchor;
  const uprightX = x + (x < 0 ? -11 : 11);
  return [
    beam([uprightX, 0, z], [uprightX, y - 10, z], 8),
    beam([uprightX, y, z], anchor, 5),
    beam([uprightX - 18, -3, z], [uprightX + 18, -3, z], 5, 28),
    beam([uprightX, -14, z], [uprightX, -58, z], 17, 26, 'load'),
  ];
}

export function rack(x: number, height: number, width: number): Box[] {
  return [
    beam([x, 0, -width / 2], [x, -height, -width / 2], 7),
    beam([x, 0, width / 2], [x, -height, width / 2], 7),
    beam([x, -height, -width / 2], [x, -height, width / 2], 5),
    beam([x - 23, -3, -width / 2], [x + 23, -3, -width / 2], 5),
    beam([x - 23, -3, width / 2], [x + 23, -3, width / 2], 5),
  ];
}
