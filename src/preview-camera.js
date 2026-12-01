import { Box3, Vector3 } from 'three';

export function fittedHalfWidth(camera, model, aspect, minimumHalfWidth) {
  const bounds = new Box3().setFromObject(model);
  if (bounds.isEmpty()) return minimumHalfWidth;

  camera.updateMatrixWorld();
  const point = new Vector3();
  let extent = 0;
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        point.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
        extent = Math.max(extent, Math.abs(point.x), Math.abs(point.y) * aspect);
      }
    }
  }
  return Math.max(minimumHalfWidth, extent * 1.18);
}
