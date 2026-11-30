"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Flame, Move3d, RotateCcw, Snowflake } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { Product } from "@/lib/types";

interface Product3DViewerProps {
  product: Product;
  initialIced?: boolean;
}

function getThemeColors() {
  if (typeof document === "undefined") {
    return { bg: 0xefe9df, floor: 0xe3d9ca, isDark: false };
  }
  const theme = document.documentElement.getAttribute("data-theme");
  if (theme === "matte-obsidian") {
    return { bg: 0x181818, floor: 0x111111, isDark: true };
  }
  return { bg: 0xefe9df, floor: 0xe2d8c8, isDark: false };
}

function buildIcedGlass(
  bottomColor: number,
  midColor: number,
  topColor: number,
  strawColor: number,
  options?: { isLayeredMatcha?: boolean; hasLime?: boolean; hasFoam?: boolean }
): THREE.Group {
  const group = new THREE.Group();

  // Tapered crystal glass outer shell
  const glassGeo = new THREE.CylinderGeometry(0.66, 0.46, 2.05, 40, 1, true);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.02,
    transmission: 0.78,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.y = 1.06;
  group.add(glass);

  // Thick crystal glass bottom
  const glassBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.47, 0.45, 0.16, 40),
    new THREE.MeshPhysicalMaterial({
      color: 0xf7f5f0,
      roughness: 0.1,
      transparent: true,
      opacity: 0.65,
    })
  );
  glassBase.position.y = 0.08;
  group.add(glassBase);

  // Glass rim highlight
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.66, 0.018, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, transparent: true, opacity: 0.65 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 2.08;
  group.add(rim);

  // 3 Distinct Realistic Liquid Layers (e.g., Oat Milk -> Swirl -> Matcha or Espresso)
  const layer1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.51, 0.44, 0.65, 36),
    new THREE.MeshStandardMaterial({ color: bottomColor, roughness: 0.28 })
  );
  layer1.position.y = 0.49;
  group.add(layer1);

  const layer2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.51, 0.45, 36),
    new THREE.MeshStandardMaterial({ color: midColor, roughness: 0.25 })
  );
  layer2.position.y = 1.04;
  group.add(layer2);

  const layer3 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.61, 0.56, 0.52, 36),
    new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.22 })
  );
  layer3.position.y = 1.52;
  group.add(layer3);

  // Subtle top microfoam (for Matcha / Iced Latte)
  if (options?.hasFoam) {
    const foam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.615, 0.61, 0.07, 36),
      new THREE.MeshStandardMaterial({
        color: options.isLayeredMatcha ? 0x6ea84f : 0xe8d5be,
        roughness: 0.55,
      })
    );
    foam.position.y = 1.81;
    group.add(foam);
  }

  // Translucent 3D Ice Cubes floating near top
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef9ff,
    roughness: 0.08,
    metalness: 0.02,
    transparent: true,
    opacity: 0.62,
  });
  const cubes: [number, number, number, number][] = [
    [-0.19, 1.72, 0.14, 0.3],
    [0.2, 1.76, -0.1, 0.8],
    [-0.02, 1.58, -0.22, 1.2],
    [0.14, 1.64, 0.2, 0.5],
  ];
  cubes.forEach(([x, y, z, r]) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), iceMat);
    cube.position.set(x, y, z);
    cube.rotation.set(r, r * 1.3, 0.25);
    group.add(cube);
  });

  // Lime wheel garnish for mocktails / refreshers
  if (options?.hasLime) {
    const limeOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: 0x3a7d32, roughness: 0.45 })
    );
    const limeInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.055, 24),
      new THREE.MeshStandardMaterial({ color: 0xbfe37d, roughness: 0.3 })
    );
    const limeGroup = new THREE.Group();
    limeGroup.add(limeOuter, limeInner);
    limeGroup.position.set(-0.34, 1.92, 0.15);
    limeGroup.rotation.set(0.4, 0.2, 0.9);
    group.add(limeGroup);
  }

  // Sleek Straw
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 2.45, 16),
    new THREE.MeshStandardMaterial({
      color: strawColor,
      roughness: 0.2,
      metalness: strawColor === 0xc9a063 ? 0.8 : 0.1,
      transparent: strawColor === 0xffffff,
      opacity: strawColor === 0xffffff ? 0.72 : 1,
    })
  );
  straw.position.set(0.18, 1.38, -0.05);
  straw.rotation.z = -0.15;
  group.add(straw);

  group.position.y = -0.95;
  return group;
}

function buildHotCup(foamColor: number, hasLatteArt: boolean): THREE.Group {
  const group = new THREE.Group();
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    roughness: 0.22,
    metalness: 0.04,
  });

  // Sculpted Saucer
  const saucerPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.7, 0),
    new THREE.Vector2(1.18, 0.12),
    new THREE.Vector2(1.22, 0.16),
    new THREE.Vector2(1.14, 0.18),
    new THREE.Vector2(0.65, 0.08),
    new THREE.Vector2(0, 0.08),
  ];
  const saucer = new THREE.Mesh(
    new THREE.LatheGeometry(saucerPoints, 48),
    ceramicMat
  );
  saucer.receiveShadow = true;
  group.add(saucer);

  // Curved Artisan Cup Profile
  const cupPoints = [
    new THREE.Vector2(0, 0.09),
    new THREE.Vector2(0.48, 0.09),
    new THREE.Vector2(0.64, 0.35),
    new THREE.Vector2(0.75, 0.75),
    new THREE.Vector2(0.78, 1.12),
    new THREE.Vector2(0.71, 1.12),
    new THREE.Vector2(0.68, 0.75),
    new THREE.Vector2(0.56, 0.35),
    new THREE.Vector2(0.42, 0.16),
    new THREE.Vector2(0, 0.16),
  ];
  const cup = new THREE.Mesh(
    new THREE.LatheGeometry(cupPoints, 48),
    ceramicMat
  );
  cup.castShadow = true;
  group.add(cup);

  // Coffee / Crema Surface
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 0.05, 40),
    new THREE.MeshStandardMaterial({ color: foamColor, roughness: 0.35 })
  );
  liquid.position.y = 1.03;
  group.add(liquid);

  // Latte Art Rosetta / Heart Accent
  if (hasLatteArt) {
    const artMat = new THREE.MeshStandardMaterial({
      color: 0xfbf7f0,
      roughness: 0.45,
    });
    const heartL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), artMat);
    heartL.scale.set(1, 0.12, 1.1);
    heartL.position.set(-0.09, 1.06, -0.04);
    const heartR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), artMat);
    heartR.scale.set(1, 0.12, 1.1);
    heartR.position.set(0.09, 1.06, -0.04);
    const heartTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 16), artMat);
    heartTip.rotation.x = Math.PI / 2;
    heartTip.scale.set(1, 1, 0.1);
    heartTip.position.set(0, 1.06, 0.12);
    group.add(heartL, heartR, heartTip);
  }

  // Ergonomic Handle
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.065, 16, 36, Math.PI * 1.15),
    ceramicMat
  );
  handle.position.set(0.73, 0.65, 0);
  handle.rotation.z = -Math.PI * 0.56;
  group.add(handle);

  group.position.y = -0.58;
  return group;
}

function buildProceduralModel(product: Product, isIced: boolean): THREE.Group {
  const group = new THREE.Group();
  const cat = product.category_id;
  const id = product.id;

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xf6f0e6,
    roughness: 0.24,
    metalness: 0.04,
  });
  const darkPlateMat = new THREE.MeshStandardMaterial({
    color: 0x2b2019,
    roughness: 0.48,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xc9a063,
    roughness: 0.24,
    metalness: 0.85,
  });

  // 1. ICED CEREMONIAL MATCHA (Accurate Layered Oat Milk + Uji Green Matcha!)
  if (id === "prod-matcha") {
    if (isIced) {
      return buildIcedGlass(0xf4ecd9, 0xa8c686, 0x4b8b3b, 0xffffff, {
        isLayeredMatcha: true,
        hasFoam: true,
      });
    }
    return buildHotCup(0x559643, true);
  }

  // 2. ICED COFFEES (Latte, Spanish Latte, Salted Caramel, White Mocha, Cold Brew, Iced Long Black)
  if (
    isIced &&
    (cat === "cat-coffee" || cat === "cat-espresso" || cat === "cat-tea")
  ) {
    if (id === "prod-cold-brew" || id === "prod-longblack" || id === "prod-v60") {
      return buildIcedGlass(0x2d170b, 0x3b1f10, 0x522e19, 0xc9a063, {
        hasFoam: false,
      });
    }
    if (id === "prod-golden-milk") {
      return buildIcedGlass(0xf5e8c8, 0xe8b94f, 0xdba02e, 0xc9a063, {
        hasFoam: true,
      });
    }
    if (id === "prod-salted-caramel") {
      return buildIcedGlass(0xc78138, 0xeedcc5, 0x6b3e22, 0xc9a063, {
        hasFoam: true,
      });
    }
    // Iced Latte / Spanish Latte / Flat White / White Mocha
    return buildIcedGlass(0xf3e7d7, 0xc49468, 0x61381f, 0xffffff, {
      hasFoam: true,
    });
  }

  // 3. MOCKTAILS & SOFT DRINKS
  if (cat === "cat-mocktail" || cat === "cat-soft") {
    if (id === "prod-hibiscus" || id === "prod-berry-mojito") {
      return buildIcedGlass(0x730f22, 0x9e1b32, 0xc42847, 0xffffff, {
        hasLime: true,
      });
    }
    if (id === "prod-cola") {
      return buildIcedGlass(0x1f0d06, 0x2e140a, 0x3d1c0f, 0xffffff, {
        hasLime: true,
      });
    }
    if (id === "prod-orange-juice") {
      return buildIcedGlass(0xe8871e, 0xf29f24, 0xf7b538, 0xffffff, {});
    }
    if (id === "prod-water") {
      return buildIcedGlass(0xdcf0f7, 0xe6f5fa, 0xf2fbff, 0xffffff, {
        hasLime: true,
      });
    }
    // Lemonade / Cool-Lime / Gazoz
    return buildIcedGlass(0xd9e87a, 0xe6f08c, 0xf0f5a6, 0xffffff, {
      hasLime: true,
    });
  }

  // 4. HOT COFFEES & TEAS
  if (cat === "cat-espresso" || cat === "cat-coffee" || cat === "cat-tea") {
    const foamColor =
      id === "prod-golden-milk"
        ? 0xe3a530
        : id === "prod-longblack" || id === "prod-v60" || id === "prod-espresso"
          ? 0x3b2011
          : id === "prod-jasmine-tea"
            ? 0xd6c778
            : 0xc29166;
    const hasArt =
      id !== "prod-longblack" &&
      id !== "prod-v60" &&
      id !== "prod-espresso" &&
      id !== "prod-jasmine-tea";
    return buildHotCup(foamColor, hasArt);
  }

  // 5. SAN SEBASTIAN CHEESECAKE (Authentic 3D Triangular Slice + Chocolate Drip!)
  if (id === "prod-sansebastian" || id === "prod-carrot-cake") {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.05, 0.1, 44),
      ceramicMat
    );
    plate.position.y = 0.05;
    group.add(plate);

    const shape = new THREE.Shape();
    shape.moveTo(-0.55, -0.75);
    shape.lineTo(0.85, -0.35);
    shape.lineTo(0.25, 0.78);
    shape.closePath();

    const cakeBody = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.72,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 4,
      }),
      new THREE.MeshStandardMaterial({
        color: id === "prod-carrot-cake" ? 0xb8763e : 0xf5e5c6,
        roughness: 0.52,
      })
    );
    cakeBody.rotation.x = -Math.PI / 2;
    cakeBody.position.set(-0.15, 0.12, 0.05);
    group.add(cakeBody);

    // Caramelized burnt top crust + glossy Belgian chocolate pour
    const topCrust = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
      }),
      new THREE.MeshStandardMaterial({
        color: id === "prod-carrot-cake" ? 0xf7f1e6 : 0x3b1b0e,
        roughness: id === "prod-carrot-cake" ? 0.45 : 0.16,
        metalness: 0.08,
      })
    );
    topCrust.rotation.x = -Math.PI / 2;
    topCrust.position.set(-0.15, 0.85, 0.05);
    group.add(topCrust);

    group.position.y = -0.45;
    return group;
  }

  // 6. CROISSANTS (Sculpted Golden Crescent Form)
  if (cat === "cat-bakery" && id.includes("croissant")) {
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.1, 1.5),
      darkPlateMat
    );
    tray.position.y = 0.05;
    group.add(tray);

    const pastryMat = new THREE.MeshStandardMaterial({
      color: 0xc98234,
      roughness: 0.58,
    });

    const segments = 7;
    for (let i = 0; i < segments; i++) {
      const t = (i / (segments - 1)) * Math.PI - Math.PI / 2;
      const radius = 0.34 * Math.cos(t * 0.72) + 0.12;
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 20, 16),
        pastryMat
      );
      seg.scale.set(1.15, 0.88, 1.0);
      seg.position.set(Math.sin(t) * 0.78, 0.34, Math.cos(t) * 0.28 - 0.12);
      group.add(seg);
    }

    group.position.y = -0.35;
    return group;
  }

  // 7. MACARONS & ECLAIR
  if (id === "prod-macaron") {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.05, 0.1, 40),
      ceramicMat
    );
    plate.position.y = 0.05;
    group.add(plate);

    const colors = [0x9bc47c, 0xd96b83, 0xf2dfc0];
    const positions: [number, number][] = [
      [-0.48, 0.25],
      [0.45, 0.25],
      [0, -0.42],
    ];
    colors.forEach((col, i) => {
      const mGroup = new THREE.Group();
      const shellMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 });
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.13, 28), shellMat);
      top.position.y = 0.22;
      const cream = new THREE.Mesh(
        new THREE.CylinderGeometry(0.31, 0.31, 0.08, 28),
        new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.4 })
      );
      cream.position.y = 0.14;
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.11, 28), shellMat);
      bot.position.y = 0.06;
      mGroup.add(top, cream, bot);
      mGroup.position.set(positions[i][0], 0.1, positions[i][1]);
      group.add(mGroup);
    });

    group.position.y = -0.35;
    return group;
  }

  // 8. YOGURT BOWL
  if (id === "prod-yogurt-bowl") {
    const bowlPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.65, 0),
      new THREE.Vector2(1.05, 0.42),
      new THREE.Vector2(1.12, 0.72),
      new THREE.Vector2(1.02, 0.72),
      new THREE.Vector2(0.95, 0.42),
      new THREE.Vector2(0.58, 0.12),
      new THREE.Vector2(0, 0.12),
    ];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPoints, 44), ceramicMat);
    group.add(bowl);

    const yogurt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.98, 0.85, 0.14, 36),
      new THREE.MeshStandardMaterial({ color: 0xfbf8f2, roughness: 0.32 })
    );
    yogurt.position.y = 0.58;
    group.add(yogurt);

    // Berries & Granola
    const berryMat1 = new THREE.MeshStandardMaterial({ color: 0x3b3561, roughness: 0.28 });
    const berryMat2 = new THREE.MeshStandardMaterial({ color: 0xb52245, roughness: 0.35 });
    const granolaMat = new THREE.MeshStandardMaterial({ color: 0xc28b46, roughness: 0.75 });
    const berries: [number, number, boolean][] = [
      [-0.35, 0.15, true],
      [-0.18, 0.34, false],
      [0.22, 0.25, true],
      [0.42, -0.1, false],
      [-0.1, -0.35, true],
      [0.12, -0.18, false],
    ];
    berries.forEach(([x, z, isBlue]) => {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        isBlue ? berryMat1 : berryMat2
      );
      b.position.set(x, 0.68, z);
      group.add(b);
    });
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08), granolaMat);
      g.position.set(Math.cos(i) * 0.52, 0.67, Math.sin(i) * 0.48);
      group.add(g);
    }

    group.position.y = -0.4;
    return group;
  }

  // 9. PACKAGED COFFEE BAG
  if (cat === "cat-packaged") {
    const bagMat = new THREE.MeshStandardMaterial({
      color: 0x241913,
      roughness: 0.58,
      metalness: 0.12,
    });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.82, 0.58), bagMat);
    bag.position.y = 0.92;
    group.add(bag);

    const label = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.6), goldMat);
    label.position.y = 1.02;
    group.add(label);

    const seal = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.1), bagMat);
    seal.position.y = 1.88;
    group.add(seal);

    group.position.y = -0.9;
    return group;
  }

  // 10. BURGER
  if (id === "prod-burger") {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.1, 0.12, 40),
      darkPlateMat
    );
    plate.position.y = 0.06;
    group.add(plate);

    const bunMat = new THREE.MeshStandardMaterial({ color: 0xd49552, roughness: 0.52 });
    const pattyMat = new THREE.MeshStandardMaterial({ color: 0x4b2617, roughness: 0.78 });
    const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xf2b531, roughness: 0.32 });

    const bottomBun = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.78, 0.28, 32), bunMat);
    bottomBun.position.y = 0.26;
    const patty1 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.22, 32), pattyMat);
    patty1.position.y = 0.5;
    const cheese = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 1.42), cheeseMat);
    cheese.position.y = 0.64;
    cheese.rotation.y = 0.3;
    const patty2 = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.83, 0.2, 32), pattyMat);
    patty2.position.y = 0.78;
    const topBun = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      bunMat
    );
    topBun.scale.set(1, 0.65, 1);
    topBun.position.y = 0.88;
    group.add(bottomBun, patty1, cheese, patty2, topBun);

    group.position.y = -0.65;
    return group;
  }

  // 11. DEFAULT ARTISAN DISH / TOAST / SANDWICH / PASTA / TIRAMISU
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.02, 0.12, 42),
    cat === "cat-main" ? darkPlateMat : ceramicMat
  );
  plate.position.y = 0.06;
  group.add(plate);

  const mainColor =
    cat === "cat-dessert"
      ? 0xf3e4c9
      : cat === "cat-breakfast" || cat === "cat-bakery"
        ? 0xd69b52
        : 0x7c4628;

  const toppingColor =
    cat === "cat-dessert"
      ? 0x3b1f13
      : cat === "cat-breakfast"
        ? 0x6f9e4c
        : 0xd4b06a;

  const baseDish = new THREE.Mesh(
    cat === "cat-breakfast" || cat === "cat-bakery"
      ? new THREE.BoxGeometry(1.35, 0.42, 1.05)
      : new THREE.CylinderGeometry(0.76, 0.82, 0.58, 36),
    new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.55 })
  );
  baseDish.position.y = 0.38;
  group.add(baseDish);

  const glaze = new THREE.Mesh(
    cat === "cat-breakfast" || cat === "cat-bakery"
      ? new THREE.BoxGeometry(1.25, 0.12, 0.95)
      : new THREE.CylinderGeometry(0.78, 0.78, 0.12, 36),
    new THREE.MeshStandardMaterial({ color: toppingColor, roughness: 0.28 })
  );
  glaze.position.y = 0.66;
  group.add(glaze);

  group.position.y = -0.45;
  return group;
}

export default function Product3DViewer({
  product,
  initialIced,
}: Product3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [isIced, setIsIced] = useState<boolean>(
    initialIced ?? Boolean(product.default_iced)
  );
  const [loadingGlb, setLoadingGlb] = useState(Boolean(product.model_3d_url));

  useEffect(() => {
    setIsIced(initialIced ?? Boolean(product.default_iced));
  }, [product.id, product.default_iced, initialIced]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 240;

    const themeColors = getThemeColors();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(themeColors.bg);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(2.4, 2.0, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Warm Luxury Studio Lighting
    const ambient = new THREE.AmbientLight(0xfff7ec, themeColors.isDark ? 1.15 : 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff2df, 1.85);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9b382, 0.95);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    // Theme-matched studio floor shadow disc
    const floorMat = new THREE.MeshStandardMaterial({
      color: themeColors.floor,
      roughness: 0.95,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.96;
    floor.receiveShadow = true;
    scene.add(floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.0;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.6;
    controlsRef.current = controls;

    // Live theme background sync
    const observer = new MutationObserver(() => {
      const next = getThemeColors();
      scene.background = new THREE.Color(next.bg);
      floorMat.color.setHex(next.floor);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    if (product.model_3d_url) {
      setLoadingGlb(true);
      const loader = new GLTFLoader();
      loader.load(
        product.model_3d_url,
        (gltf) => {
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 2.0 / maxDim;
          model.scale.setScalar(scale);
          const center = box.getCenter(new THREE.Vector3());
          model.position.sub(center.multiplyScalar(scale));
          scene.add(model);
          setLoadingGlb(false);
        },
        undefined,
        () => {
          scene.add(buildProceduralModel(product, isIced));
          setLoadingGlb(false);
        }
      );
    } else {
      scene.add(buildProceduralModel(product, isIced));
      setLoadingGlb(false);
    }

    let animId = 0;
    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [product, isIced]);

  const resetCamera = () => {
    triggerHaptic("light");
    controlsRef.current?.reset();
  };

  return (
    <div className="relative h-60 w-full select-none overflow-hidden bg-[var(--bg-elevated)]">
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {loadingGlb && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--bg-elevated)]/70 backdrop-blur-sm">
          <span className="rounded-full bg-[var(--brand-primary)] px-3 py-1 text-xs font-medium text-[var(--text-inverse)]">
            3D Model Yükleniyor...
          </span>
        </div>
      )}

      {/* Hot / Iced 3D Model Toggle for Dual-Serve Coffees & Teas */}
      {product.supports_iced && (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/90 p-0.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setIsIced(false);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
              !isIced
                ? "bg-[var(--brand-primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <Flame className="h-3 w-3" />
            Sıcak
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setIsIced(true);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
              isIced
                ? "bg-[var(--brand-primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <Snowflake className="h-3 w-3" />
            Buzlu
          </button>
        </div>
      )}

      {/* Interactive 360° Hint */}
      {!product.supports_iced && (
        <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/85 px-2.5 py-1 text-[10px] font-medium text-[var(--text-primary)] shadow-sm backdrop-blur-md">
          <Move3d className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          360° sürükleyin
        </div>
      )}

      {/* Reset Camera Button */}
      <button
        type="button"
        onClick={resetCamera}
        aria-label="Kamerayı sıfırla"
        className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/85 text-[var(--text-primary)] shadow-sm backdrop-blur-md"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
