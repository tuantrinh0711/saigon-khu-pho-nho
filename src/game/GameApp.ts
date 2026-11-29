import { AudioListener, PerspectiveCamera, WebGLRenderer } from 'three';
import { AssetLoader } from '../assets/AssetLoader';
import { assetManifest } from '../assets/AssetManifest';
import type { AudioService } from '../engine/audio/AudioService';
import { ThreeAudioRuntime, WebAudioService } from '../engine/audio/WebAudioService';
import { GameLoop } from '../engine/GameLoop';
import { createRenderer } from '../engine/rendering/RendererFactory';
import { QualityController } from '../engine/rendering/QualityController';
import type { QualityProfile, QualityChoice } from '../engine/rendering/QualityProfiles';
import { SceneManager } from '../engine/scene/SceneManager';
import { BootstrapScene } from './world/BootstrapScene';

export class GameApp {
  private readonly renderer: WebGLRenderer;
  private readonly camera = new PerspectiveCamera(55, 1, 0.1, 100);
  private readonly scenes = new SceneManager();
  private readonly loop: GameLoop;
  private readonly quality: QualityController;
  private readonly audio: WebAudioService;

  constructor(
    private readonly host: HTMLElement,
    private readonly onQualityChanged: (profile: QualityProfile, automatic: boolean) => void = () => {},
    private readonly canChangeQualityAutomatically: () => boolean = () => true,
  ) {
    this.renderer = createRenderer(host);
    this.quality = new QualityController(this.renderer, this.onQualityChanged, this.canChangeQualityAutomatically);
    this.audio = new WebAudioService(() => {
      const listener = new AudioListener();
      this.camera.add(listener);
      return new ThreeAudioRuntime(listener, this.camera);
    }, new AssetLoader(), assetManifest);
    this.scenes.setCurrent(new BootstrapScene(this.camera));
    this.loop = new GameLoop(
      this.renderer,
      (deltaSeconds) => this.scenes.update(deltaSeconds),
      () => this.renderer.render(this.scenes.getCurrent().scene, this.camera),
    );
    this.loop.setFrameObserver((deltaSeconds, timeMilliseconds) => this.quality.update(deltaSeconds, timeMilliseconds));
    window.addEventListener('resize', this.resize);
  }

  setQualityChoice(choice: QualityChoice): void {
    this.quality.setChoice(choice);
    this.resize();
  }

  getQualityChoice(): QualityChoice {
    return this.quality.getChoice();
  }

  getQualityProfile(): QualityProfile {
    return this.quality.getProfile();
  }

  getAudioService(): AudioService {
    return this.audio;
  }

  start(): void {
    this.resize();
    this.loop.start();
  }

  dispose(): void {
    this.loop.stop();
    this.audio.dispose();
    this.scenes.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    window.removeEventListener('resize', this.resize);
  }

  private readonly resize = (): void => {
    const width = Math.max(1, this.host.clientWidth || window.innerWidth);
    const height = Math.max(1, this.host.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.quality.getProfile().pixelRatioCap) * this.quality.getProfile().renderScale);
  };
}
