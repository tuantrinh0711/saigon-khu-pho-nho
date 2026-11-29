export type QualityTier = 'low' | 'balanced' | 'high' | 'ultra';
export type QualityChoice = 'auto' | QualityTier;

export interface QualityProfile {
  tier: QualityTier;
  labelKey: `quality.${QualityTier}`;
  rendererBackend: 'webgl2';
  renderScale: number;
  pixelRatioCap: number;
  targetFps: number;
  antialias: boolean;
  outputPrecision: 'mediump' | 'highp';
  postProcessing: 'off' | 'optional';
  maxVisibleTriangles: number;
  maxDrawCalls: number;
  terrainDetail: number;
  objectDensity: number;
  vegetationDensity: number;
  lodDistances: readonly [number, number, number];
  maxTextureSize: number;
  compressedTextureVariant: 'basis-etc1s' | 'basis-uastc';
  anisotropy: number;
  normalMaps: boolean;
  detailMaps: boolean;
  materialComplexity: 'basic' | 'standard' | 'layered' | 'advanced';
  environmentMapSize: number;
  dynamicLights: number;
  shadowCasters: number;
  shadowMapSize: number;
  shadowCascades: number;
  contactShadows: boolean;
  bakedLighting: boolean;
  decalBudget: number;
  particleBudget: number;
  transparentEffectBudget: number;
  reflectionQuality: 'off' | 'baked' | 'low' | 'medium';
  drawDistance: number;
  maxSkinnedMeshes: number;
  maxBonesPerRig: number;
  animationUpdateHz: number;
  animationInterpolation: boolean;
  blendLayers: number;
  facialAnimation: boolean;
  lipSync: boolean;
  proceduralIk: boolean;
  secondaryMotion: boolean;
  hairMotion: boolean;
  clothSimulation: boolean;
  ragdolls: boolean;
  physicsReactions: boolean;
  crowdActors: number;
  crowdUpdateHz: number;
  animationThrottleDistance: number;
  assetMemoryMb: number;
  textureMemoryMb: number;
  geometryMemoryMb: number;
  cacheMemoryMb: number;
  preloadMemoryMb: number;
  streamingRadius: number;
  concurrentAssetLoads: number;
  workerCount: number;
}

// These are initial budget ceilings for future systems, not measured performance claims.
export const QUALITY_PROFILES: Readonly<Record<QualityTier, QualityProfile>> = {
  low: {
    tier: 'low', labelKey: 'quality.low', rendererBackend: 'webgl2', renderScale: 0.75, pixelRatioCap: 1,
    targetFps: 30, antialias: true, outputPrecision: 'highp', postProcessing: 'off',
    maxVisibleTriangles: 150_000, maxDrawCalls: 120, terrainDetail: 0.25, objectDensity: 0.35, vegetationDensity: 0.3,
    lodDistances: [12, 32, 65], maxTextureSize: 512, compressedTextureVariant: 'basis-etc1s', anisotropy: 1,
    normalMaps: false, detailMaps: false, materialComplexity: 'basic', environmentMapSize: 128, dynamicLights: 1,
    shadowCasters: 0, shadowMapSize: 0, shadowCascades: 0, contactShadows: false, bakedLighting: true, decalBudget: 24, particleBudget: 80,
    transparentEffectBudget: 12, reflectionQuality: 'off', drawDistance: 80, maxSkinnedMeshes: 4,
    maxBonesPerRig: 64, animationUpdateHz: 30, animationInterpolation: true, blendLayers: 1,
    facialAnimation: false, lipSync: false, proceduralIk: false, secondaryMotion: false, hairMotion: false,
    clothSimulation: false, ragdolls: false, physicsReactions: false, crowdActors: 2, crowdUpdateHz: 10,
    animationThrottleDistance: 24, assetMemoryMb: 256, textureMemoryMb: 128, geometryMemoryMb: 64,
    cacheMemoryMb: 64, preloadMemoryMb: 64, streamingRadius: 60, concurrentAssetLoads: 1, workerCount: 1,
  },
  balanced: {
    tier: 'balanced', labelKey: 'quality.balanced', rendererBackend: 'webgl2', renderScale: 0.9, pixelRatioCap: 1.5,
    targetFps: 45, antialias: true, outputPrecision: 'highp', postProcessing: 'off',
    maxVisibleTriangles: 400_000, maxDrawCalls: 250, terrainDetail: 0.5, objectDensity: 0.6, vegetationDensity: 0.55,
    lodDistances: [20, 55, 110], maxTextureSize: 1024, compressedTextureVariant: 'basis-uastc', anisotropy: 2,
    normalMaps: true, detailMaps: false, materialComplexity: 'standard', environmentMapSize: 256, dynamicLights: 2,
    shadowCasters: 1, shadowMapSize: 512, shadowCascades: 1, contactShadows: false, bakedLighting: true, decalBudget: 64, particleBudget: 250,
    transparentEffectBudget: 32, reflectionQuality: 'baked', drawDistance: 140, maxSkinnedMeshes: 8,
    maxBonesPerRig: 96, animationUpdateHz: 45, animationInterpolation: true, blendLayers: 2,
    facialAnimation: true, lipSync: true, proceduralIk: false, secondaryMotion: true, hairMotion: true,
    clothSimulation: false, ragdolls: false, physicsReactions: false, crowdActors: 6, crowdUpdateHz: 20,
    animationThrottleDistance: 38, assetMemoryMb: 512, textureMemoryMb: 256, geometryMemoryMb: 128,
    cacheMemoryMb: 128, preloadMemoryMb: 128, streamingRadius: 110, concurrentAssetLoads: 2, workerCount: 2,
  },
  high: {
    tier: 'high', labelKey: 'quality.high', rendererBackend: 'webgl2', renderScale: 1, pixelRatioCap: 2,
    targetFps: 60, antialias: true, outputPrecision: 'highp', postProcessing: 'off',
    maxVisibleTriangles: 1_000_000, maxDrawCalls: 500, terrainDetail: 0.75, objectDensity: 0.85, vegetationDensity: 0.8,
    lodDistances: [30, 85, 170], maxTextureSize: 2048, compressedTextureVariant: 'basis-uastc', anisotropy: 8,
    normalMaps: true, detailMaps: true, materialComplexity: 'layered', environmentMapSize: 512, dynamicLights: 4,
    shadowCasters: 2, shadowMapSize: 1024, shadowCascades: 2, contactShadows: true, bakedLighting: true, decalBudget: 160, particleBudget: 700,
    transparentEffectBudget: 80, reflectionQuality: 'low', drawDistance: 220, maxSkinnedMeshes: 16,
    maxBonesPerRig: 128, animationUpdateHz: 60, animationInterpolation: true, blendLayers: 3,
    facialAnimation: true, lipSync: true, proceduralIk: true, secondaryMotion: true, hairMotion: true,
    clothSimulation: false, ragdolls: false, physicsReactions: true, crowdActors: 12, crowdUpdateHz: 30,
    animationThrottleDistance: 60, assetMemoryMb: 1024, textureMemoryMb: 512, geometryMemoryMb: 256,
    cacheMemoryMb: 256, preloadMemoryMb: 256, streamingRadius: 180, concurrentAssetLoads: 3, workerCount: 3,
  },
  ultra: {
    tier: 'ultra', labelKey: 'quality.ultra', rendererBackend: 'webgl2', renderScale: 1.15, pixelRatioCap: 2.5,
    targetFps: 60, antialias: true, outputPrecision: 'highp', postProcessing: 'off',
    maxVisibleTriangles: 2_000_000, maxDrawCalls: 900, terrainDetail: 1, objectDensity: 1, vegetationDensity: 1,
    lodDistances: [45, 125, 260], maxTextureSize: 4096, compressedTextureVariant: 'basis-uastc', anisotropy: 16,
    normalMaps: true, detailMaps: true, materialComplexity: 'advanced', environmentMapSize: 1024, dynamicLights: 6,
    shadowCasters: 4, shadowMapSize: 2048, shadowCascades: 3, contactShadows: true, bakedLighting: false, decalBudget: 320, particleBudget: 1400,
    transparentEffectBudget: 160, reflectionQuality: 'medium', drawDistance: 320, maxSkinnedMeshes: 28,
    maxBonesPerRig: 160, animationUpdateHz: 60, animationInterpolation: true, blendLayers: 4,
    facialAnimation: true, lipSync: true, proceduralIk: true, secondaryMotion: true, hairMotion: true,
    clothSimulation: true, ragdolls: true, physicsReactions: true, crowdActors: 24, crowdUpdateHz: 60,
    animationThrottleDistance: 90, assetMemoryMb: 2048, textureMemoryMb: 1024, geometryMemoryMb: 512,
    cacheMemoryMb: 512, preloadMemoryMb: 384, streamingRadius: 280, concurrentAssetLoads: 4, workerCount: 4,
  },
};

export const QUALITY_TIER_ORDER: readonly QualityTier[] = ['low', 'balanced', 'high', 'ultra'];

export function isQualityChoice(value: string | null): value is QualityChoice {
  return value === 'auto' || QUALITY_TIER_ORDER.includes(value as QualityTier);
}
