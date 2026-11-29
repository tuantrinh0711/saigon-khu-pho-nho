import {
  CapsuleGeometry,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'three';

/** A lightweight stylized neighborhood courier with procedural walk motion. */
export class ExplorerCharacter {
  readonly root = new Group();
  private readonly leftArm: Group;
  private readonly rightArm: Group;
  private readonly leftLeg: Group;
  private readonly rightLeg: Group;
  private readonly torso: Mesh;
  private phase = 0;

  constructor() {
    this.root.name = 'Player.Explorer';
    const skin = new MeshStandardMaterial({ color: '#c88f68', roughness: 0.88 });
    const shirt = new MeshStandardMaterial({ color: '#078f5a', roughness: 0.82 });
    const helmet = new MeshStandardMaterial({ color: '#07965f', roughness: 0.42, metalness: 0.08 });
    const trim = new MeshStandardMaterial({ color: '#171c1b', roughness: 0.76 });
    const white = new MeshStandardMaterial({ color: '#f2f2e9', roughness: 0.74 });
    const trousers = new MeshStandardMaterial({ color: '#3d5c5d', roughness: 0.93 });
    const hair = new MeshStandardMaterial({ color: '#332d28', roughness: 0.95 });
    const shoes = new MeshStandardMaterial({ color: '#343531', roughness: 0.94 });
    const dark = new MeshBasicMaterial({ color: '#25241f' });

    const torsoGeometry = new CapsuleGeometry(0.31, 0.62, 5, 12);
    this.torso = new Mesh(torsoGeometry, shirt);
    this.torso.name = 'Player.Torso';
    this.torso.position.y = 1.05;
    this.root.add(this.torso);

    const zipper = new Mesh(new CapsuleGeometry(0.014, 0.78, 3, 6), trim);
    zipper.name = 'Player.Jacket.Zipper';
    zipper.position.set(0, 1.08, 0.301);
    this.root.add(zipper);

    const collar = new Mesh(new TorusGeometry(0.205, 0.052, 8, 20), trim);
    collar.name = 'Player.Jacket.Collar';
    collar.position.set(0, 1.58, 0);
    collar.rotation.x = Math.PI / 2;
    this.root.add(collar);

    // A clean, non-text logo badge keeps the jacket readable at the gameplay camera distance.
    const badge = new Mesh(new CircleGeometry(0.075, 16), white);
    badge.name = 'Player.Jacket.Badge';
    badge.position.set(-0.17, 1.23, 0.314);
    this.root.add(badge);
    const badgeMark = new Mesh(new CapsuleGeometry(0.012, 0.044, 3, 6), shirt);
    badgeMark.name = 'Player.Jacket.BadgeMark';
    badgeMark.position.set(-0.17, 1.23, 0.32);
    this.root.add(badgeMark);

    const head = new Mesh(new SphereGeometry(0.245, 16, 12), skin);
    head.name = 'Player.Head';
    head.scale.set(0.92, 1.12, 0.9);
    head.position.set(0, 1.76, 0);
    this.root.add(head);
    // Green open-face helmet, black lower trim and a short front lip (+Z is forward).
    const helmetShell = new Mesh(new SphereGeometry(0.275, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.57), helmet);
    helmetShell.name = 'Player.Helmet.Shell';
    helmetShell.scale.set(1.08, 0.83, 1.02);
    helmetShell.position.set(0, 1.96, -0.012);
    this.root.add(helmetShell);
    const helmetBand = new Mesh(new TorusGeometry(0.238, 0.028, 7, 20), trim);
    helmetBand.name = 'Player.Helmet.Trim';
    helmetBand.position.set(0, 1.865, 0);
    helmetBand.rotation.x = Math.PI / 2;
    this.root.add(helmetBand);
    const helmetPeak = new Mesh(new SphereGeometry(0.13, 12, 8), helmet);
    helmetPeak.name = 'Player.Helmet.Peak';
    helmetPeak.scale.set(1.15, 0.18, 0.48);
    helmetPeak.position.set(0, 1.88, 0.205);
    this.root.add(helmetPeak);

    for (const side of [-1, 1]) {
      const eye = new Mesh(new SphereGeometry(0.024, 8, 6), dark);
      eye.position.set(side * 0.076, 1.78, 0.211);
      this.root.add(eye);
    }
    const nose = new Mesh(new SphereGeometry(0.035, 8, 6), skin);
    nose.position.set(0, 1.705, 0.226);
    this.root.add(nose);

    this.leftArm = this.makeLimb('Player.Arm.Left', 0.095, 0.43, shirt, [-0.34, 1.29, 0]);
    this.rightArm = this.makeLimb('Player.Arm.Right', 0.095, 0.43, shirt, [0.34, 1.29, 0]);
    this.addSleeveStripe(this.leftArm, -1, white);
    this.addSleeveStripe(this.rightArm, 1, white);
    this.leftArm.add(this.makeHand(skin));
    this.rightArm.add(this.makeHand(skin));
    this.leftLeg = this.makeLimb('Player.Leg.Left', 0.12, 0.5, trousers, [-0.145, 0.51, 0]);
    this.rightLeg = this.makeLimb('Player.Leg.Right', 0.12, 0.5, trousers, [0.145, 0.51, 0]);
    const leftShoe = this.makeShoe(shoes, [-0.145, -0.25, 0.065]);
    const rightShoe = this.makeShoe(shoes, [0.145, -0.25, 0.065]);
    this.leftLeg.add(leftShoe);
    this.rightLeg.add(rightShoe);
    this.root.add(this.leftArm, this.rightArm, this.leftLeg, this.rightLeg);

    const shadow = new Mesh(new CircleGeometry(0.34, 20), new MeshBasicMaterial({
      color: '#252b2a', transparent: true, opacity: 0.2, depthWrite: false,
    }));
    shadow.name = 'Player.GroundShadow';
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.018;
    this.root.add(shadow);
  }

  update(deltaSeconds: number, moving: boolean): void {
    this.phase += deltaSeconds * (moving ? 10.5 : 2.2);
    const stride = moving ? Math.sin(this.phase) : 0;
    const idleBreath = moving ? 0 : Math.sin(this.phase) * 0.008;
    this.leftLeg.rotation.x = stride * 0.48;
    this.rightLeg.rotation.x = -stride * 0.48;
    this.leftArm.rotation.x = -stride * 0.3;
    this.rightArm.rotation.x = stride * 0.3;
    this.root.position.y = moving ? Math.abs(Math.sin(this.phase * 2)) * 0.035 : idleBreath;
    this.torso.rotation.x = moving ? -0.045 : 0;
  }

  dispose(): void {
    this.root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
  }

  private makeLimb(name: string, radius: number, length: number, material: MeshStandardMaterial, position: [number, number, number]): Group {
    const pivot = new Group();
    pivot.name = name;
    pivot.position.set(...position);
    const capsule = new Mesh(new CapsuleGeometry(radius, length, 4, 10), material);
    capsule.position.y = -length * 0.18;
    pivot.add(capsule);
    return pivot;
  }

  private makeHand(material: MeshStandardMaterial): Mesh {
    const hand = new Mesh(new SphereGeometry(0.105, 10, 8), material);
    hand.position.y = -0.34;
    hand.scale.set(0.82, 0.9, 0.8);
    return hand;
  }

  private addSleeveStripe(arm: Group, side: -1 | 1, material: MeshStandardMaterial): void {
    const stripe = new Mesh(new CapsuleGeometry(0.013, 0.35, 3, 6), material);
    stripe.name = 'Player.Jacket.SleeveStripe';
    stripe.position.set(side * 0.071, -0.075, 0.035);
    arm.add(stripe);
  }

  private makeShoe(material: MeshStandardMaterial, position: [number, number, number]): Mesh {
    const shoe = new Mesh(new SphereGeometry(0.13, 10, 8), material);
    shoe.position.set(...position);
    shoe.scale.set(0.82, 0.54, 1.35);
    return shoe;
  }
}
