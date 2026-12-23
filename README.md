# lumina-wgsl

![Lumina WGSL Banner](assets/banner.jpg)

WebGPU WGSL compute shaders and TypeScript primitives for 3D Eulerian fluid simulation, volumetric light scattering, and WGSL path-tracer code generation.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![WebGPU](https://img.shields.io/badge/WebGPU-WGSL-cyan.svg)](https://www.w3.org/TR/webgpu/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org/)

## Installation

```bash
npm install lumina-wgsl
```

Requires Node.js >= 20 and a WebGPU-capable runtime when executing pipelines.

## Exported API

### Main entry (`lumina-wgsl`)

- **`FluidGrid`** (`GridDimensions`, `PingPongTexture`)
  - Allocates 3D ping-pong `GPUTexture`s (`velocity`, `density`, `pressure`) plus `divergence` and `curl` textures.
  - `FluidGrid.calculateMemoryFootprintBytes(dimensions)` — exact byte estimate using 46 bytes/voxel across the allocated `rgba16float`/`r16float` textures.
  - `FluidGrid.calculateWorkgroupDispatches(dimensions)` — ceiling dispatch counts for `@workgroup_size(8, 8, 4)`.
  - `destroy()` — destroys allocated GPU textures.
- **`LuminaSimulator`** (`SimulatorConfig`)
  - Creates compute pipelines for advection, divergence, Jacobi pressure relaxation, velocity projection, curl, and vorticity confinement.
  - `LuminaSimulator.packSimulationParams(config)` — packs simulation parameters into a 64-byte `ArrayBuffer` for WebGPU uniform buffers.
  - `step(commandEncoder)` — dispatches velocity advection, divergence, Jacobi iterations, pressure projection, and density advection on the GPU.
  - `getDensityTexture()`, `getVelocityTexture()`, `destroy()`.
  - Note: `curlPipeline` and `vorticityPipeline` are compiled during init, though `step()` currently runs advection → divergence → Jacobi → projection → density advection.
- **`VolumetricRenderer`** (`VolumetricLightingConfig`)
  - Compiles the `volumetricLightShader` compute pipeline and allocates a uniform buffer and linear sampler.
  - `VolumetricRenderer.packLightingUniforms(config)` — packs lighting configuration into a 64-byte (16-float) `Float32Array`.
  - `render(commandEncoder, densityTexture, outputTarget, width, height)` — dispatches the compute pass for the target dimensions (`ceil(width / 16)`, `ceil(height / 16)`). Note: bind group wiring for `densityTexture`, `outputTarget`, and `uniformBuffer` is not yet performed inside `render()`.
- **WGSL shader strings**
  - `advectShader`
  - `buoyancyShader`
  - `divergenceShader`
  - `jacobiShader`, `projectVelocityShader`
  - `vorticityShader`, `applyVorticityShader`
  - `volumetricLightShader`

### Subpath entry (`lumina-wgsl/path-tracer`)

- `generatePathTracerWGSL()` — concatenates the modular path-tracer WGSL generator functions:
  - `getRandomWGSL()`
  - `getRayWGSL()`
  - `getCameraWGSL()`
  - `getMaterialWGSL()`
  - `getSphereWGSL()`
  - `getHitRecordWGSL()`
  - `getBRDFWGSL()`
  - `getTracerWGSL()`
  - `getComputeWGSL()`

## Usage

```ts
import {
  FluidGrid,
  LuminaSimulator,
  VolumetricRenderer,
} from 'lumina-wgsl';

const dimensions = { x: 128, y: 128, z: 64 };
const bytes = FluidGrid.calculateMemoryFootprintBytes(dimensions);
const workgroups = FluidGrid.calculateWorkgroupDispatches(dimensions);

const adapter = await navigator.gpu.requestAdapter();
const device = await adapter!.requestDevice();

const simulator = new LuminaSimulator(device, {
  gridDimensions: dimensions,
  jacobiIterations: 24,
  dt: 0.016,
  decay: 0.998,
  vorticityScale: 2.5,
  useMacCormack: true,
});

const params = LuminaSimulator.packSimulationParams({
  gridDimensions: dimensions,
});

const lightingUniforms = VolumetricRenderer.packLightingUniforms({
  lightPosition: [10, 20, 30],
  lightColor: [1.0, 0.9, 0.8],
  scatteringG: 0.75,
  absorption: 0.1,
  densityScale: 1.0,
  stepCount: 64,
});
```

## Development

```bash
npm run build   # Compile TypeScript (NodeNext ESM) to dist/
npm test        # Run Vitest suite
npm run demo    # Serve examples/index.html
```

## License

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE).
