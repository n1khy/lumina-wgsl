import { getRayWGSL } from './ray.js';
import { getCameraWGSL } from './camera.js';
import { getRandomWGSL } from './random.js';
import { getMaterialWGSL } from './material.js';
import { getSphereWGSL } from './sphere.js';
import { getHitRecordWGSL } from './hit.js';
import { getBRDFWGSL } from './brdf.js';
import { getTracerWGSL } from './tracer.js';
import { getComputeWGSL } from './compute.js';

export function generatePathTracerWGSL(): string {
  return [
    getRandomWGSL(),
    getRayWGSL(),
    getCameraWGSL(),
    getMaterialWGSL(),
    getHitRecordWGSL(),
    getSphereWGSL(),
    getBRDFWGSL(),
    getTracerWGSL(),
    getComputeWGSL(),
  ].join('\n');
}
