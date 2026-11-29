export type AssetKind = 'gltf' | 'texture' | 'audio';

interface BaseAssetDefinition {
  readonly id: string;
  readonly kind: AssetKind;
  readonly url: string;
}

export interface AudioAssetDefinition extends BaseAssetDefinition {
  readonly kind: 'audio';
  /** Ordered codec/encoding alternatives. They are tried only if the primary URL fails to decode. */
  readonly fallbackUrls?: readonly string[];
  readonly gain?: number;
  readonly loop?: boolean;
  readonly priority?: number;
  readonly maxConcurrent?: number;
}

export type AssetDefinition =
  | (BaseAssetDefinition & { readonly kind: 'gltf' | 'texture' })
  | AudioAssetDefinition;

/** Add approved game assets here; keep the bootstrap scene asset-free. */
export const assetManifest: readonly AssetDefinition[] = [];
