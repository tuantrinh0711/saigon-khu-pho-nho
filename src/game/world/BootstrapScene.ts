import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Fog,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  Material,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import type { BufferGeometry } from 'three';
import type { SceneModule } from '../../engine/scene/SceneManager';

/** Painted Saigon corner blockout. Replace the procedural paint and props with reviewed assets later. */
export class BootstrapScene implements SceneModule {
  readonly scene = new Scene();
  private readonly paintedMaterials: MeshStandardMaterial[] = [];

  constructor(camera: PerspectiveCamera) {
    this.scene.background = new Color('#9ab9bd');
    this.scene.fog = new Fog('#9ab9bd', 22, 46);
    camera.fov = 44;
    camera.updateProjectionMatrix();
    camera.position.set(9.4, 10.5, 11.4);
    camera.lookAt(0, 1.8, -0.8);

    this.scene.add(new HemisphereLight('#e7f2ed', '#35383a', 2.0));
    const sun = new DirectionalLight('#ffdda9', 3.4);
    sun.position.set(-5, 12, 7);
    sun.castShadow = true;
    sun.shadow.radius = 3;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    this.scene.add(sun);

    this.buildGround();
    this.buildMainShophouses();
    this.buildSideAlley();
    this.buildStreetDetails();
    this.buildFlyerWall();
    this.buildNoticeMarker();
    this.buildOverheadWires();
  }

  update(deltaSeconds: number): void {
    // The environment is intentionally still; camera and set dressing are the focus of this blockout.
    void deltaSeconds;
  }

  dispose(): void {
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    const textures = new Set<CanvasTexture>();
    this.scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof Line) {
        geometries.add(object.geometry);
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        objectMaterials.forEach((material) => {
          materials.add(material);
          if (material instanceof MeshStandardMaterial && material.map instanceof CanvasTexture) {
            textures.add(material.map);
          }
        });
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    this.scene.clear();
  }

  private buildGround(): void {
    this.addBox('Street.Foundation', [80, 0.3, 80], [0, -0.3, 0], this.material('#867f72', 0.96));
    this.addPlane('Street.Asphalt', [27, 14.5], [0, -0.125, 2.35], this.painted('#414a4c', '#272f30', '#777264', 142), true);
    this.addPlane('Sidewalk.Main', [24, 2.4], [0, 0.015, -3.15], this.material('#b9a88d', 0.96), true);
    this.addPlane('Alley.Paving', [3.1, 10], [5.35, 0.01, -8.1], this.material('#6d7068', 0.98), true);

    for (let x = -11; x <= 11; x += 1.15) {
      this.addBox(`Curb.Main.${x}`, [1.05, 0.22, 0.28], [x, 0.1, -2.0], this.material('#d4c3a7', 0.92));
    }
    for (let x = -10.8; x <= 10.8; x += 4.8) {
      this.addBox(`Road.Mark.${x}`, [2.2, 0.018, 0.12], [x, -0.105, 2.0], this.material('#d2b987', 0.85));
    }
    for (let x = -10.6; x <= 10.6; x += 1.05) {
      this.addBox(`Sidewalk.Joint.${x}`, [0.025, 0.012, 1.8], [x, 0.03, -3.15], this.material('#8f8777', 0.95));
    }

    this.addBox('Step.Shopfront.Upper', [5.8, 0.18, 0.52], [-2.75, 0.14, -2.62], this.material('#d9c7aa', 0.92));
    this.addBox('Step.Shopfront.Lower', [5.5, 0.15, 0.46], [-2.75, 0.07, -2.35], this.material('#a98e70', 0.95));
  }

  private buildMainShophouses(): void {
    this.buildShop(-4.35, 4.7, '#d4b17e', 'TẠP HÓA', '#b64f38', 0);
    this.buildShop(0.65, 4.8, '#9ba99d', 'CÀ PHÊ', '#315a57', 1);

    const upperWall = this.painted('#c9bda5', '#887a68', '#eee0c1', 18);
    this.addBox('Facade.UpperStory', [10.2, 2.2, 0.42], [-1.85, 4.75, -4.72], upperWall);
    this.addBox('Roof.AwningEdge', [10.8, 0.22, 0.55], [-1.85, 3.75, -4.45], this.material('#454442', 0.9));
    this.addBox('Roof.SlopedCanopy', [10.7, 0.2, 1.45], [-1.85, 5.96, -5.12], this.material('#55514b', 0.91));

    for (const x of [-5.2, -3.3, -1.4, 0.5, 2.4]) {
      this.addWindow(x, 4.85, -4.47, 1.25, 1.15);
      this.addBox(`Balcony.Rail.${x}`, [1.55, 0.07, 0.08], [x, 4.12, -4.2], this.material('#4d514a', 0.82));
      for (let post = -0.62; post <= 0.62; post += 0.31) {
        this.addBox(`Balcony.Post.${x}.${post}`, [0.045, 0.48, 0.045], [x + post, 3.9, -4.2], this.material('#4d514a', 0.82));
      }
    }

    this.addACUnit(-5.8, 3.5, -4.27);
    this.addACUnit(2.8, 3.25, -4.27);
  }

  private buildShop(centerX: number, width: number, baseColor: string, signText: string, signColor: string, seed: number): void {
    const wall = this.painted(baseColor, '#6c675b', '#f2d8a5', seed + 1);
    const frontZ = -4.42;
    this.addBox(`Shop.${signText}.Wall`, [width, 3.8, 0.55], [centerX, 1.95, -4.75], wall);

    const sign = this.signTexture(signText, signColor, '#f3dfb1');
    const signMaterial = new MeshStandardMaterial({ map: sign, roughness: 0.82, color: '#ffffff' });
    this.paintedMaterials.push(signMaterial);
    this.addBox(`Shop.Sign.${signText}`, [width - 0.35, 0.62, 0.12], [centerX, 3.48, frontZ], signMaterial);

    const awningColors = signText === 'TẠP HÓA' ? ['#c66b4c', '#e3c58e'] : ['#3c7068', '#e1d5b8'];
    for (let stripe = 0; stripe < 8; stripe += 1) {
      const stripeWidth = (width - 0.2) / 8;
      this.addBox(`Awning.${seed}.${stripe}`, [stripeWidth + 0.01, 0.14, 0.9],
        [centerX - width / 2 + 0.1 + stripeWidth * (stripe + 0.5), 2.98, frontZ + 0.36],
        this.material(awningColors[stripe % 2] ?? '#c66b4c', 0.82));
    }

    this.addBox(`Shop.Shutter.${seed}`, [1.55, 1.82, 0.07], [centerX - 0.9, 1.22, frontZ + 0.03], this.material('#234d50', 0.88));
    for (let slat = 0; slat < 8; slat += 1) {
      this.addBox(`Shop.ShutterSlat.${seed}.${slat}`, [1.52, 0.035, 0.035], [centerX - 0.9, 0.48 + slat * 0.19, frontZ + 0.08], this.material('#58817b', 0.8));
    }
    this.addBox(`Shop.Door.${seed}`, [0.82, 2.08, 0.08], [centerX + width * 0.29, 1.18, frontZ + 0.03], this.material('#423c35', 0.88));
    this.addBox(`Shop.Door.Glass.${seed}`, [0.52, 1.1, 0.025], [centerX + width * 0.29, 1.55, frontZ + 0.09], this.material('#82938c', 0.3));
    this.addBox(`Shop.Pillar.${seed}`, [0.22, 2.6, 0.2], [centerX - width * 0.48, 1.3, frontZ + 0.1], this.material('#d4c5aa', 0.9));
    this.addBox(`Shop.PillarRight.${seed}`, [0.22, 2.6, 0.2], [centerX + width * 0.48, 1.3, frontZ + 0.1], this.material('#d4c5aa', 0.9));
  }

  private buildSideAlley(): void {
    const sidePaint = this.painted('#85877a', '#434b49', '#c5b494', 33);
    this.addBox('Alley.SideBuilding', [0.85, 5.6, 4.8], [7.05, 2.75, -5.6], sidePaint);
    this.addBox('Alley.SideBuilding.Roof', [1.4, 0.38, 5.1], [6.95, 5.66, -5.6], this.material('#484944', 0.91));
    this.addBox('Alley.Entry.Shadow', [0.18, 3.9, 2.45], [5.75, 1.95, -5.02], this.material('#252d2d', 0.95));

    for (let step = 0; step < 3; step += 1) {
      this.addBox(`Alley.Step.${step}`, [1.7 - step * 0.15, 0.12, 0.35], [5.6, 0.07 + step * 0.1, -3.84 - step * 0.3], this.material('#c5b395', 0.96));
    }

    this.addBox('Alley.CrateA', [0.75, 0.62, 0.58], [4.75, 0.35, -4.03], this.painted('#9b704d', '#543f32', '#cda777', 10));
    this.addBox('Alley.CrateB', [0.58, 0.72, 0.54], [4.68, 1.0, -4.04], this.painted('#a77e57', '#4e4538', '#d3ad78', 12));
    this.addBox('Alley.ACShadow', [1.2, 0.08, 0.45], [6.97, 4.7, -5.5], this.material('#393c39', 0.86));
    for (const [bay, z] of [-7.25, -5.55, -4.05].entries()) {
      this.addBox(`Alley.SideWindow.Frame.${bay}`, [0.08, 1.42, 1.72], [7.52, 3.75, z], this.material('#403f39', 0.87));
      this.addBox(`Alley.SideWindow.Shutter.${bay}`, [0.1, 1.23, 1.44], [7.58, 3.75, z], this.material(bay === 1 ? '#aa6247' : '#55736d', 0.75));
      for (let slat = 0; slat < 6; slat += 1) {
        this.addBox(`Alley.SideWindow.Slat.${bay}.${slat}`, [0.035, 0.035, 1.4], [7.65, 3.26 + slat * 0.18, z], this.material('#c7b99e', 0.86));
      }
      this.addBox(`Alley.SideWindow.Sill.${bay}`, [0.34, 0.12, 1.9], [7.62, 2.98, z], this.material('#c2aa80', 0.9));
    }
    this.addBox('Alley.SidePosterBoard', [0.09, 1.1, 1.25], [7.54, 1.85, -5.55], this.painted('#d2b986', '#55493e', '#eee0c1', 87));
    this.addBox('Alley.SideDoor', [0.1, 2.1, 1.08], [7.52, 1.1, -3.5], this.material('#4b463c', 0.86));
    this.addBox('Alley.SideDoor.Panel', [0.035, 1.12, 0.74], [7.59, 1.46, -3.5], this.material('#71827a', 0.48));
    this.addBox('Alley.SideAwning', [0.92, 0.16, 1.8], [7.55, 2.72, -3.6], this.material('#54746c', 0.82));
    this.addACUnit(7.78, 4.15, -5.6, true);
  }

  private buildStreetDetails(): void {
    this.addStool(-6.4, -2.62, '#be5c43');
    this.addStool(-5.2, -2.64, '#bd684a');
    this.addStool(-4.0, -2.62, '#c27a4e');
    this.addBox('Shop.Display.Crate', [0.75, 0.48, 0.55], [1.9, 0.26, -2.72], this.painted('#a77c55', '#504236', '#d5b47c', 22));
    this.addBox('Shop.Display.Crate.Top', [0.8, 0.08, 0.6], [1.9, 0.54, -2.72], this.material('#c19b67', 0.91));

    this.addScooter(-8.15, 0.02, 1.7);
    this.addPlanter(3.25, -2.55, '#52614d');
    this.addPlanter(-0.7, -2.6, '#49624e');

    const lampStem = this.material('#343a38', 0.75);
    this.addCylinder('Street.Lamp.Pole', 0.055, 3.9, [0.06, 1.95, -2.18], lampStem);
    this.addBox('Street.Lamp.Arm', [1.0, 0.055, 0.055], [0.5, 3.83, -2.18], lampStem);
    this.addSphere('Street.Lamp.Shade', [0.28, 0.12, 0.2], [0.94, 3.73, -2.18], this.material('#497267', 0.58));
    const lamp = new DirectionalLight('#f5c47a', 0.65);
    lamp.position.set(0.9, 3.55, -2.0);
    this.scene.add(lamp);
  }

  private buildFlyerWall(): void {
    const wallBoard = this.painted('#786b5d', '#343b3a', '#b8a58a', 81);
    this.addBox('FlyerWall.Plaster', [2.9, 1.75, 0.055], [-1.8, 1.65, -4.085], wallBoard);
    const flyers = [
      { x: -2.78, y: 2.05, w: 0.5, h: 0.73, color: '#e0c995', tilt: -0.04 },
      { x: -2.23, y: 2.18, w: 0.65, h: 0.86, color: '#d8b77d', tilt: 0.025 },
      { x: -1.54, y: 2.06, w: 0.56, h: 0.72, color: '#c36b4e', tilt: -0.025 },
      { x: -0.96, y: 2.2, w: 0.62, h: 0.9, color: '#e1d3ad', tilt: 0.04 },
      { x: -2.4, y: 1.32, w: 0.76, h: 0.55, color: '#b8c4b5', tilt: -0.015 },
      { x: -1.58, y: 1.35, w: 0.67, h: 0.58, color: '#d4ba8e', tilt: 0.02 },
      { x: -0.87, y: 1.4, w: 0.46, h: 0.5, color: '#bf5748', tilt: -0.035 },
    ];
    flyers.forEach((flyer, index) => {
      const flyerMaterial = new MeshStandardMaterial({
        map: this.paperTexture(flyer.color, index + 100),
        roughness: 0.98,
        side: DoubleSide,
      });
      this.paintedMaterials.push(flyerMaterial);
      const paper = this.addBox(`Flyer.${index}`, [flyer.w, flyer.h, 0.018], [flyer.x, flyer.y, -4.035], flyerMaterial);
      paper.rotation.z = flyer.tilt;
    });
  }

  private buildNoticeMarker(): void {
    const marker = new MeshStandardMaterial({ color: '#e8bb62', emissive: '#71512b', emissiveIntensity: 0.28, roughness: 0.72 });
    const pin = this.addSphere('Notice.Highlight.Pin', [0.16, 0.16, 0.09], [-2.23, 2.54, -3.985], marker);
    pin.rotation.z = -0.15;
  }

  private buildOverheadWires(): void {
    const wireMaterial = new LineBasicMaterial({ color: '#292f30', transparent: true, opacity: 0.76 });
    const paths: readonly (readonly [number, number, number][])[] = [
      [[-10, 6.4, -4.2], [-5, 6.05, -3.5], [0, 6.25, -4.2], [5.5, 5.9, -3.7], [10.5, 6.2, -4.1]],
      [[-9, 6.85, -4.4], [-3, 6.68, -4], [3, 6.78, -4.35], [9, 6.58, -4.0]],
      [[-7, 5.8, -4.1], [-2, 5.55, -3.7], [4, 5.72, -4.4], [10, 5.5, -3.9]],
    ];
    for (const points of paths) {
      const curve = new CatmullRomCurve3(points.map((point) => new Vector3(point[0], point[1], point[2])));
      this.scene.add(new Line(new TubeGeometry(curve, 40, 0.018, 4, false), wireMaterial));
    }
  }

  private addWindow(x: number, y: number, z: number, width: number, height: number): void {
    this.addBox(`Window.Shadow.${x}`, [width, height, 0.06], [x, y, z], this.material('#51483d', 0.89));
    this.addBox(`Window.Glass.${x}`, [width - 0.18, height - 0.2, 0.035], [x, y, z + 0.045], this.material('#56716e', 0.35));
    this.addBox(`Window.Shutter.${x}`, [0.16, height - 0.1, 0.08], [x - width * 0.36, y, z + 0.1], this.material('#536d68', 0.85));
    this.addBox(`Window.Frame.${x}`, [width + 0.12, 0.09, 0.1], [x, y + height * 0.52, z + 0.11], this.material('#d1c0a4', 0.9));
  }

  private addACUnit(x: number, y: number, z: number, rotated = false): void {
    const unit = this.addBox(`Prop.AC.${x}`, [0.92, 0.48, 0.54], [x, y, z], this.material('#b5b2a6', 0.7));
    if (rotated) unit.rotation.y = Math.PI / 2;
    this.addCylinder(`Prop.AC.Fan.${x}`, 0.04, 0.02, [x, y, z + 0.28], this.material('#62665f', 0.78), 16);
    this.addBox(`Prop.AC.Shadow.${x}`, [1.05, 0.07, 0.58], [x, y - 0.3, z], this.material('#454641', 0.95));
  }

  private addStool(x: number, z: number, color: string): void {
    const stool = this.material(color, 0.8);
    this.addBox(`Prop.Stool.Seat.${x}`, [0.42, 0.11, 0.36], [x, 0.43, z], stool);
    for (const dx of [-0.14, 0.14]) {
      for (const dz of [-0.11, 0.11]) this.addBox(`Prop.Stool.Leg.${x}.${dx}.${dz}`, [0.045, 0.35, 0.045], [x + dx, 0.22, z + dz], stool);
    }
  }

  private addScooter(x: number, y: number, z: number): void {
    const rubber = this.material('#252b2b', 0.96);
    this.addTorus('Prop.Scooter.Wheel.Back', 0.32, 0.07, [x - 0.72, y + 0.34, z], rubber);
    this.addTorus('Prop.Scooter.Wheel.Front', 0.32, 0.07, [x + 0.67, y + 0.34, z], rubber);
    this.addBox('Prop.Scooter.Body', [1.15, 0.5, 0.36], [x, y + 0.68, z], this.material('#45726a', 0.5));
    this.addBox('Prop.Scooter.Seat', [0.7, 0.14, 0.4], [x - 0.17, y + 1.0, z], this.material('#383936', 0.76));
    this.addBox('Prop.Scooter.Handle', [0.68, 0.06, 0.06], [x + 0.52, y + 1.2, z], this.material('#414440', 0.72));
    this.addSphere('Prop.Scooter.Headlight', [0.2, 0.17, 0.12], [x + 0.64, y + 0.83, z + 0.18], this.material('#e7d59f', 0.32));
  }

  private addPlanter(x: number, z: number, green: string): void {
    this.addCylinder(`Prop.Planter.Pot.${x}`, 0.35, 0.48, [x, 0.24, z], this.material('#9e7653', 0.94), 8);
    for (let leaf = 0; leaf < 5; leaf += 1) {
      const angle = leaf * Math.PI * 0.4;
      const leafMesh = this.addBox(`Prop.Planter.Leaf.${x}.${leaf}`, [0.12, 0.85, 0.1],
        [x + Math.cos(angle) * 0.18, 0.82, z + Math.sin(angle) * 0.18], this.material(green, 0.92));
      leafMesh.rotation.z = Math.cos(angle) * 0.3;
      leafMesh.rotation.x = Math.sin(angle) * 0.25;
    }
  }

  private addPlane(name: string, size: [number, number], position: [number, number, number], material: Material, horizontal = false): Mesh {
    const geometry = new PlaneGeometry(size[0], size[1]);
    const mesh = new Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(...position);
    if (horizontal) mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    return mesh;
  }

  private addBox(name: string, size: [number, number, number], position: [number, number, number], material: Material): Mesh {
    const mesh = new Mesh(new BoxGeometry(...size), material);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    return mesh;
  }

  private addCylinder(name: string, radius: number, height: number, position: [number, number, number], material: Material, segments = 12): Mesh {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, height, segments), material);
    mesh.name = name;
    mesh.position.set(...position);
    this.scene.add(mesh);
    return mesh;
  }

  private addTorus(name: string, radius: number, tube: number, position: [number, number, number], material: Material): Mesh {
    const mesh = new Mesh(new TorusGeometry(radius, tube, 8, 20), material);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.y = Math.PI / 2;
    this.scene.add(mesh);
    return mesh;
  }

  private addSphere(name: string, size: [number, number, number], position: [number, number, number], material: Material): Mesh {
    const mesh = new Mesh(new SphereGeometry(0.5, 12, 8), material);
    mesh.name = name;
    mesh.scale.set(...size);
    mesh.position.set(...position);
    this.scene.add(mesh);
    return mesh;
  }

  private material(color: string, roughness: number): MeshStandardMaterial {
    return new MeshStandardMaterial({ color, roughness, metalness: 0.02 });
  }

  private painted(base: string, shadow: string, highlight: string, seed: number): MeshStandardMaterial {
    const texture = this.paintTexture(base, shadow, highlight, seed);
    const material = new MeshStandardMaterial({ map: texture, roughness: 0.95, color: '#ffffff' });
    this.paintedMaterials.push(material);
    return material;
  }

  private paintTexture(base: string, shadow: string, highlight: string, seed: number): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas drawing is unavailable.');
    context.fillStyle = base;
    context.fillRect(0, 0, canvas.width, canvas.height);
    let state = seed >>> 0;
    const random = (): number => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 0xffffffff;
    };
    for (let stroke = 0; stroke < 360; stroke += 1) {
      context.globalAlpha = 0.12 + random() * 0.24;
      context.strokeStyle = random() > 0.45 ? shadow : highlight;
      context.lineWidth = 1 + random() * 6;
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + random() * 70 - 35, y + random() * 18 - 9, x + random() * 110 - 55, y + random() * 34 - 17);
      context.stroke();
    }
    context.globalAlpha = 1;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 2;
    return texture;
  }

  private paperTexture(base: string, seed: number): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas drawing is unavailable.');
    context.fillStyle = base;
    context.fillRect(0, 0, 256, 384);
    let state = seed >>> 0;
    const random = (): number => {
      state = (state * 1103515245 + 12345) >>> 0;
      return state / 0xffffffff;
    };
    for (let mark = 0; mark < 80; mark += 1) {
      context.globalAlpha = 0.08 + random() * 0.16;
      context.fillStyle = random() > 0.5 ? '#5b5145' : '#fff0c6';
      context.fillRect(random() * 256, random() * 384, 8 + random() * 64, 1 + random() * 5);
    }
    context.globalAlpha = 0.55;
    context.fillStyle = '#3b3933';
    context.fillRect(20, 34, 150, 5);
    context.fillRect(20, 52, 105, 3);
    context.fillRect(20, 65, 190, 2);
    context.fillRect(20, 75, 175, 2);
    context.fillRect(20, 86, 150, 2);
    context.fillRect(20, 285, 195, 3);
    context.fillRect(20, 296, 165, 2);
    context.globalAlpha = 1;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 2;
    return texture;
  }

  private signTexture(label: string, background: string, foreground: string): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas drawing is unavailable.');
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#e4c68e';
    context.lineWidth = 7;
    context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    context.fillStyle = foreground;
    context.font = 'bold 56px Georgia, serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, canvas.width / 2, canvas.height / 2 + 2);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }
}
