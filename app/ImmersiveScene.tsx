"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { PointerLockControls } from "three/examples/jsm/controls/PointerLockControls.js";
import { VRButton } from "three/examples/jsm/webxr/VRButton.js";
import { buildGeneratedWorld, type WorldPlan } from "./generatedWorld";

type Props = {
  topic: string;
  worldPlan?: WorldPlan | null;
  infection: boolean;
  demo: string | null;
  onRegion: (name: string, progress: number) => void;
  onLocked: (locked: boolean) => void;
};

export default function ImmersiveScene({
  topic,
  worldPlan,
  infection,
  demo,
  onRegion,
  onLocked,
}: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const live = useRef({ infection, demo });
  useEffect(() => {
    live.current = { infection, demo };
  }, [infection, demo]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const generated = topic !== "The Human Heart";
    const lower = topic.toLowerCase();
    const atom = /atom|atomic|element/.test(lower);
    const egypt = /egypt/.test(lower);
    const soccer = /soccer|football|fifa|world cup/.test(lower);
    const computer =
      /computer|cpu|processor|binary|motherboard|ram|software|coding/.test(
        lower,
      );
    const space = /space|solar|planet|astronomy|quantum/.test(lower);
    const history = /rome|egypt|revolution|history|empire/.test(lower);
    const nature = /photo|plant|cell|biology|forest/.test(lower);
    const earth = /volcano|earth|tectonic|core|geology/.test(lower);
    const palette = atom
      ? 0x3926a8
      : soccer
        ? 0x087a3e
        : computer
          ? 0x073977
          : space
            ? 0x172678
            : history
              ? 0xc58b45
              : nature
                ? 0x126355
                : earth
                  ? 0x7a2815
                  : 0x164e8e;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
      egypt ? 0x88b9d2 : generated ? 0x020817 : 0x080208,
    );
    scene.fog = new THREE.FogExp2(
      egypt ? 0xc99a61 : generated ? palette : 0x180612,
      egypt ? 0.006 : 0.018,
    );
    const camera = new THREE.PerspectiveCamera(
      76,
      host.clientWidth / host.clientHeight,
      0.05,
      260,
    );
    camera.position.set(0, 1.65, 8);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.xr.enabled = true;
    host.appendChild(renderer.domElement);
    const controls = new PointerLockControls(camera, renderer.domElement);
    let unlockedAt = 0;
    const requestLock = () => {
      if (
        controls.isLocked ||
        document.pointerLockElement ||
        Date.now() - unlockedAt < 1200
      )
        return;
      try {
        controls.lock();
      } catch {}
    };
    controls.addEventListener("lock", () => onLocked(true));
    controls.addEventListener("unlock", () => {
      unlockedAt = Date.now();
      onLocked(false);
    });
    renderer.domElement.addEventListener("click", requestLock);
    const keys = new Set<string>();
    const down = (e: KeyboardEvent) => keys.add(e.code);
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    scene.add(
      new THREE.HemisphereLight(
        egypt ? 0xffe4b0 : 0xffc8d8,
        egypt ? 0x6c3e1f : 0x160414,
        egypt ? 3 : 1.5,
      ),
    );
    if (egypt) {
      const sun = new THREE.DirectionalLight(0xffd893, 5);
      sun.position.set(-12, 22, 8);
      scene.add(sun);
    }
    const red = new THREE.MeshStandardMaterial({
      color: 0x6f071d,
      roughness: 0.68,
      metalness: 0.08,
      side: THREE.BackSide,
    });
    const vessel = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 8, 150, 48, 1, true),
      red,
    );
    vessel.rotation.x = Math.PI / 2;
    vessel.position.z = -55;
    scene.add(vessel);
    const vesselLines = new THREE.Mesh(
      new THREE.CylinderGeometry(7.92, 7.92, 150, 36, 8, true),
      new THREE.MeshBasicMaterial({
        color: 0xff4062,
        wireframe: true,
        transparent: true,
        opacity: 0.055,
        side: THREE.BackSide,
      }),
    );
    vesselLines.rotation.x = Math.PI / 2;
    vesselLines.position.z = -55;
    scene.add(vesselLines);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(egypt ? 34 : 14, 150),
      new THREE.MeshStandardMaterial({
        color: egypt ? 0xd3a45f : 0x26040d,
        roughness: 0.82,
        transparent: !egypt,
        opacity: 0.82,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.2, -55);
    scene.add(floor);
    const addCell = (type: string, pos: THREE.Vector3, scale = 1) => {
      const g = new THREE.Group();
      g.position.copy(pos);
      g.userData.type = type;
      const isWhite = type !== "red";
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(isWhite ? 0.55 : 0.42, 20, 16),
        new THREE.MeshStandardMaterial({
          color: isWhite ? (type === "virus" ? 0xa8ff62 : 0xe6f5ff) : 0xe31f4f,
          roughness: 0.36,
          emissive: isWhite
            ? type === "virus"
              ? 0x2c7500
              : 0x203b4b
            : 0x43000b,
          emissiveIntensity: 0.6,
        }),
      );
      if (!isWhite) body.scale.set(1, 0.28, 1);
      g.add(body);
      if (type === "virus")
        for (let i = 0; i < 12; i++) {
          const spike = new THREE.Mesh(
            new THREE.ConeGeometry(0.08, 0.28, 6),
            new THREE.MeshBasicMaterial({ color: 0xb7ff72 }),
          );
          const n = new THREE.Vector3().randomDirection();
          spike.position.copy(n.multiplyScalar(0.66));
          spike.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            n.normalize(),
          );
          g.add(spike);
        }
      g.scale.setScalar(scale);
      scene.add(g);
      return g;
    };
    const redCells = Array.from({ length: 65 }, (_, i) =>
      addCell(
        "red",
        new THREE.Vector3(
          (Math.random() - 0.5) * 11,
          Math.random() * 5 - 1,
          -Math.random() * 135 + 10,
        ),
        0.75 + Math.random() * 0.5,
      ),
    );
    const immuneTypes = [
      "macrophage",
      "neutrophil",
      "dendritic",
      "helper-t",
      "b-cell",
      "killer-t",
      "memory",
    ];
    const immune = immuneTypes.map((t, i) =>
      addCell(
        t,
        new THREE.Vector3(
          (i % 2 ? 1 : -1) * (2 + Math.random() * 2),
          0.2 + Math.random() * 2,
          -28 - i * 13,
        ),
        1 + (i % 2) * 0.25,
      ),
    );
    const viruses = Array.from({ length: 18 }, (_, i) =>
      addCell(
        "virus",
        new THREE.Vector3(
          (Math.random() - 0.5) * 5,
          Math.random() * 3,
          -66 - Math.random() * 15,
        ),
        0.38 + Math.random() * 0.25,
      ),
    );
    const heart = new THREE.Group();
    heart.position.set(0, 2, -28);
    for (let i = 0; i < 2; i++) {
      const chamber = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 30, 24),
        new THREE.MeshStandardMaterial({
          color: 0x8e0d2d,
          roughness: 0.4,
          emissive: 0x2d0008,
          emissiveIntensity: 0.7,
        }),
      );
      chamber.position.x = i ? 1.4 : -1.4;
      heart.add(chamber);
    }
    scene.add(heart);
    const lungs = new THREE.Group();
    lungs.position.set(0, 2, -50);
    for (let i = 0; i < 2; i++) {
      const lung = new THREE.Mesh(
        new THREE.SphereGeometry(2.7, 28, 20),
        new THREE.MeshStandardMaterial({
          color: 0xff8aaa,
          transparent: true,
          opacity: 0.5,
          roughness: 0.55,
        }),
      );
      lung.scale.set(0.7, 1.35, 0.48);
      lung.position.x = i ? 2.2 : -2.2;
      lungs.add(lung);
    }
    scene.add(lungs);
    const lymph = new THREE.Group();
    lymph.position.set(0, 0.5, -86);
    for (let i = 0; i < 7; i++) {
      const node = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.7 + Math.random() * 0.25, 2),
        new THREE.MeshStandardMaterial({
          color: 0x67d8c7,
          emissive: 0x0c3d38,
          emissiveIntensity: 1,
        }),
      );
      node.position.set(
        (Math.random() - 0.5) * 6,
        Math.random() * 4,
        (Math.random() - 0.5) * 5,
      );
      lymph.add(node);
    }
    scene.add(lymph);
    const antibodies = Array.from({ length: 16 }, (_, i) => {
      const y = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: 0x68e8ff });
      for (const r of [-0.6, 0.6]) {
        const arm = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6),
          mat,
        );
        arm.rotation.z = r;
        arm.position.y = 0.25;
        y.add(arm);
      }
      y.position.set(
        (Math.random() - 0.5) * 8,
        Math.random() * 4,
        -75 - Math.random() * 18,
      );
      scene.add(y);
      return y;
    });
    const modules = new THREE.Group();
    scene.add(modules);
    if (generated) {
      vessel.visible = false;
      vesselLines.visible = false;
      heart.visible = false;
      lungs.visible = false;
      lymph.visible = false;
      redCells.forEach((x) => (x.visible = false));
      immune.forEach((x) => (x.visible = false));
      const glow = new THREE.MeshStandardMaterial({
        color: palette,
        emissive: egypt ? 0x2a1305 : palette,
        emissiveIntensity: egypt ? 0.04 : 0.8,
        roughness: egypt ? 0.82 : 0.3,
        metalness: egypt ? 0 : 0.25,
      });
      if (worldPlan) {
        floor.visible = false;
        buildGeneratedWorld(scene, worldPlan);
      } else if (soccer) {
        scene.background = new THREE.Color(0x76bce8);
        scene.fog = new THREE.FogExp2(0xb9ddf0, 0.004);
        floor.visible = false;
        const grass = new THREE.Mesh(
          new THREE.PlaneGeometry(28, 150),
          new THREE.MeshStandardMaterial({ color: 0x08783f, roughness: 0.92 }),
        );
        grass.rotation.x = -Math.PI / 2;
        grass.position.set(0, -1.18, -55);
        modules.add(grass);
        const lineMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.9,
        });
        const postMat = new THREE.MeshStandardMaterial({
          color: 0xf5f7ff,
          metalness: 0.15,
          roughness: 0.35,
        });
        const ballMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.45,
        });
        const playerMat = new THREE.MeshStandardMaterial({
          color: 0x1767ff,
          roughness: 0.55,
        });
        for (let station = 0; station < 6; station++) {
          const z = -8 - station * 21;
          const center = new THREE.Mesh(
            new THREE.RingGeometry(3.2, 3.28, 64),
            lineMat,
          );
          center.rotation.x = -Math.PI / 2;
          center.position.set(0, -1.15, z);
          modules.add(center);
          const halfway = new THREE.Mesh(
            new THREE.PlaneGeometry(0.08, 20),
            lineMat,
          );
          halfway.rotation.x = -Math.PI / 2;
          halfway.position.set(0, -1.14, z);
          modules.add(halfway);
          const ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.34, 24, 18),
            ballMat,
          );
          ball.position.set(0, -0.78, z);
          ball.userData.phase = station;
          modules.add(ball);
          for (let i = 0; i < 8; i++) {
            const player = new THREE.Group();
            const body = new THREE.Mesh(
              new THREE.CapsuleGeometry(0.24, 0.75, 5, 10),
              i % 2
                ? playerMat
                : new THREE.MeshStandardMaterial({
                    color: 0xff3b45,
                    roughness: 0.55,
                  }),
            );
            body.position.y = 0.1;
            player.add(body);
            const head = new THREE.Mesh(
              new THREE.SphereGeometry(0.18, 14, 10),
              new THREE.MeshStandardMaterial({ color: 0xb87952 }),
            );
            head.position.y = 0.9;
            player.add(head);
            player.position.set(
              ((i % 4) - 1.5) * 2.4,
              -0.35,
              z + (i < 4 ? -3 : 3),
            );
            modules.add(player);
          }
          for (const x of [-4, 4]) {
            const post = new THREE.Mesh(
              new THREE.BoxGeometry(0.1, 2.5, 0.1),
              postMat,
            );
            post.position.set(x, 0.05, z - 8);
            modules.add(post);
          }
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(8.1, 0.1, 0.1),
            postMat,
          );
          bar.position.set(0, 1.3, z - 8);
          modules.add(bar);
        }
      } else if (computer) {
        scene.background = new THREE.Color(0x010711);
        scene.fog = new THREE.FogExp2(0x031a35, 0.008);
        floor.visible = false;
        const board = new THREE.Mesh(
          new THREE.PlaneGeometry(24, 150),
          new THREE.MeshStandardMaterial({
            color: 0x063c31,
            metalness: 0.25,
            roughness: 0.58,
          }),
        );
        board.rotation.x = -Math.PI / 2;
        board.position.set(0, -1.18, -55);
        modules.add(board);
        const traceMat = new THREE.MeshBasicMaterial({ color: 0x38ffc4 });
        for (let i = 0; i < 18; i++) {
          const trace = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.025, 140),
            traceMat,
          );
          trace.position.set(-10 + i * 1.18, -1.11, -55);
          modules.add(trace);
        }
        for (let station = 0; station < 6; station++) {
          const z = -8 - station * 21;
          const chip = new THREE.Mesh(
            new THREE.BoxGeometry(5, 0.7, 5),
            new THREE.MeshStandardMaterial({
              color: station === 1 ? 0x20242e : 0x121820,
              metalness: 0.78,
              roughness: 0.25,
              emissive: 0x004b61,
              emissiveIntensity: 0.6,
            }),
          );
          chip.position.set(0, -0.72, z);
          modules.add(chip);
          for (let pin = 0; pin < 12; pin++) {
            const x = ((pin % 6) - 2.5) * 0.72;
            const side = pin < 6 ? -1 : 1;
            const contact = new THREE.Mesh(
              new THREE.BoxGeometry(0.3, 0.08, 0.85),
              new THREE.MeshBasicMaterial({ color: 0xffcb60 }),
            );
            contact.position.set(x, -0.74, z + side * 3);
            modules.add(contact);
          }
          for (let r = 0; r < 4; r++) {
            const ram = new THREE.Mesh(
              new THREE.BoxGeometry(0.28, 2.5, 5),
              new THREE.MeshStandardMaterial({
                color: 0x0f9a67,
                metalness: 0.25,
                roughness: 0.45,
              }),
            );
            ram.position.set(-6 + r * 0.65, 0.15, z);
            modules.add(ram);
          }
          for (let p = 0; p < 10; p++) {
            const packet = new THREE.Mesh(
              new THREE.BoxGeometry(0.25, 0.25, 0.55),
              new THREE.MeshBasicMaterial({
                color: p % 2 ? 0x58e7ff : 0xffd45c,
              }),
            );
            packet.position.set(((p % 5) - 2) * 1.1, 0.25, z + 6 - p * 0.9);
            packet.userData.phase = p + station;
            modules.add(packet);
          }
        }
      } else if (atom) {
        scene.background = new THREE.Color(0x01030c);
        scene.fog = new THREE.FogExp2(0x080b26, 0.009);
        floor.visible = false;
        const protonMat = new THREE.MeshStandardMaterial({
          color: 0xff416c,
          emissive: 0x8b0929,
          emissiveIntensity: 0.8,
          roughness: 0.3,
        });
        const neutronMat = new THREE.MeshStandardMaterial({
          color: 0x55a7ff,
          emissive: 0x123f85,
          emissiveIntensity: 0.7,
          roughness: 0.3,
        });
        const electronMat = new THREE.MeshBasicMaterial({ color: 0x9affff });
        for (let station = 0; station < 6; station++) {
          const z = -8 - station * 21;
          const nucleus = new THREE.Group();
          nucleus.position.set(0, 1.7, z);
          for (let i = 0; i < 8 + station * 2; i++) {
            const particle = new THREE.Mesh(
              new THREE.SphereGeometry(0.3, 18, 14),
              i % 2 ? protonMat : neutronMat,
            );
            particle.position.set(
              ((i % 3) - 1) * 0.42,
              ((Math.floor(i / 3) % 3) - 1) * 0.4,
              ((i % 2) - 0.5) * 0.45,
            );
            nucleus.add(particle);
          }
          modules.add(nucleus);
          for (
            let shell = 1;
            shell <= Math.min(3, 1 + Math.floor(station / 2));
            shell++
          ) {
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(1.6 + shell * 0.75, 0.018, 6, 96),
              new THREE.MeshBasicMaterial({
                color: 0x6feaff,
                transparent: true,
                opacity: 0.42,
              }),
            );
            ring.position.set(0, 1.7, z);
            ring.rotation.set(shell * 0.55, shell * 0.38, 0);
            modules.add(ring);
            for (let e = 0; e < shell * 2; e++) {
              const electron = new THREE.Mesh(
                new THREE.SphereGeometry(0.11, 12, 10),
                electronMat,
              );
              const a = (e / (shell * 2)) * Math.PI * 2;
              electron.position.set(
                Math.cos(a) * (1.6 + shell * 0.75),
                1.7 + Math.sin(a) * (1.6 + shell * 0.75),
                z,
              );
              modules.add(electron);
            }
          }
        }
      } else if (egypt) {
        const nile = new THREE.Mesh(
          new THREE.PlaneGeometry(5, 150),
          new THREE.MeshStandardMaterial({
            color: 0x167ca4,
            roughness: 0.18,
            metalness: 0.15,
            transparent: true,
            opacity: 0.86,
          }),
        );
        nile.rotation.x = -Math.PI / 2;
        nile.position.set(10, -1.05, -55);
        modules.add(nile);
        for (let station = 0; station < 6; station++) {
          const z = -10 - station * 22;
          for (const x of [-4.1, 4.1]) {
            const column = new THREE.Group();
            const shaft = new THREE.Mesh(
              new THREE.CylinderGeometry(0.38, 0.48, 5.5, 16),
              glow,
            );
            shaft.position.y = 1.55;
            column.add(shaft);
            const capital = new THREE.Mesh(
              new THREE.BoxGeometry(1.25, 0.38, 1.25),
              glow,
            );
            capital.position.y = 4.35;
            column.add(capital);
            column.position.set(x, 0, z);
            modules.add(column);
          }
          const obelisk = new THREE.Mesh(
            new THREE.ConeGeometry(0.65, 5.8, 4),
            glow,
          );
          obelisk.position.set(station % 2 ? -7 : 7, 1.7, z - 5);
          modules.add(obelisk);
        }
        for (let i = 0; i < 3; i++) {
          const pyramid = new THREE.Mesh(
            new THREE.ConeGeometry(5 - i * 0.7, 6 + i, 4),
            glow,
          );
          pyramid.position.set(-13 + i * 9, 1.8, -45 - i * 30);
          pyramid.rotation.y = Math.PI / 4;
          modules.add(pyramid);
        }
      } else {
        floor.material = new THREE.MeshStandardMaterial({
          color: palette,
          emissive: palette,
          emissiveIntensity: 0.12,
          wireframe: true,
          transparent: true,
          opacity: 0.72,
        });
        for (let station = 0; station < 6; station++) {
          const z = -8 - station * 21;
          const gate = new THREE.Mesh(
            new THREE.TorusGeometry(5.8, 0.055, 8, 80),
            new THREE.MeshBasicMaterial({
              color: 0x76e4ff,
              transparent: true,
              opacity: 0.32,
            }),
          );
          gate.position.set(0, 2, z);
          modules.add(gate);
          for (let i = 0; i < 10; i++) {
            let obj: THREE.Mesh;
            if (space)
              obj = new THREE.Mesh(
                new THREE.SphereGeometry(0.35 + (i % 4) * 0.16, 20, 16),
                glow,
              );
            else if (history)
              obj = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.32, 2.3 + (i % 3), 12),
                glow,
              );
            else if (nature)
              obj = new THREE.Mesh(
                new THREE.IcosahedronGeometry(0.45 + (i % 3) * 0.16, 2),
                glow,
              );
            else if (earth)
              obj = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.5 + (i % 3) * 0.2, 1),
                glow,
              );
            else
              obj = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.5 + (i % 3) * 0.16, 1),
                glow,
              );
            const lane = ((i % 5) - 2) * 1.6;
            obj.position.set(
              lane,
              0.5 + (i % 3) * 0.9,
              z - 2 - Math.floor(i / 5) * 4,
            );
            obj.userData.phase = i + station;
            modules.add(obj);
          }
        }
      }
    }
    const guide = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.3, 2),
      new THREE.MeshBasicMaterial({ color: 0x74efff, wireframe: true }),
    );
    guide.add(orb);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.015, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x8af4ff,
        transparent: true,
        opacity: 0.7,
      }),
    );
    guide.add(halo);
    scene.add(guide);
    guide.add(new THREE.PointLight(0x58dfff, 4, 6));
    let disposed = false;
    if (navigator.xr)
      navigator.xr
        .isSessionSupported("immersive-vr")
        .then((supported) => {
          if (supported && !disposed) {
            const b = VRButton.createButton(renderer);
            b.classList.add("vr-entry");
            host.appendChild(b);
          }
        })
        .catch(() => {});
    const clock = new THREE.Clock();
    let lastRegion = "";
    const regions = worldPlan
      ? [
          { z: 22, name: "World orientation" },
          { z: -56, name: "Core concept" },
          { z: -134, name: "How it works" },
          { z: -212, name: "Cause and effect" },
          { z: -290, name: "Applied example" },
          { z: -368, name: "Knowledge checkpoint" },
        ]
      : generated
      ? [
          { z: 2, name: "World orientation" },
          { z: -22, name: "Core concept" },
          { z: -43, name: "How it works" },
          { z: -72, name: "Cause and effect" },
          { z: -92, name: "Applied example" },
          { z: -118, name: "Knowledge checkpoint" },
        ]
      : [
          { z: 2, name: "Arterial bloodstream" },
          { z: -22, name: "Heart chambers" },
          { z: -43, name: "Lung exchange" },
          { z: -72, name: "Capillary network" },
          { z: -92, name: "Venous return" },
          { z: -118, name: "Circulation complete" },
        ];
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.04);
      const t = clock.elapsedTime;
      if (controls.isLocked) {
        const speed = (keys.has("ShiftLeft") ? 9 : 5) * dt;
        if (keys.has("KeyW")) controls.moveForward(speed);
        if (keys.has("KeyS")) controls.moveForward(-speed);
        if (keys.has("KeyA")) controls.moveRight(-speed);
        if (keys.has("KeyD")) controls.moveRight(speed);
        camera.position.y = Math.max(0.1, Math.min(5, camera.position.y));
        camera.position.z = Math.max(
          worldPlan ? -455 : -126,
          Math.min(worldPlan ? 55 : 10, camera.position.z),
        );
        camera.position.x = Math.max(
          worldPlan ? -82 : -6,
          Math.min(worldPlan ? 82 : 6, camera.position.x),
        );
      }
      const nearest = regions.reduce((a, b) =>
        Math.abs(camera.position.z - b.z) < Math.abs(camera.position.z - a.z)
          ? b
          : a,
      );
      if (nearest.name !== lastRegion) {
        lastRegion = nearest.name;
        onRegion(
          nearest.name,
          Math.max(
            0,
            Math.min(1, (8 - camera.position.z) / (worldPlan ? 470 : 134)),
          ),
        );
      }
      redCells.forEach((c, i) => {
        c.position.z -= dt * (1.2 + (i % 3) * 0.22);
        c.rotation.y += dt;
        if (c.position.z < -130) c.position.z = 12;
      });
      immune.forEach((c, i) => {
        c.rotation.y += dt * 0.7;
        c.position.y += Math.sin(t * 1.3 + i) * dt * 0.12;
      });
      viruses.forEach((v, i) => {
        v.visible = !generated && live.current.infection;
        v.rotation.x += dt;
        v.rotation.y += dt * 1.5;
        if (live.current.demo === "mutation")
          v.scale.setScalar(0.55 + Math.sin(t * 3 + i) * 0.12);
      });
      antibodies.forEach((a, i) => {
        a.visible =
          !generated &&
          (live.current.infection || live.current.demo === "antibodies");
        a.rotation.z = Math.sin(t + i);
        a.position.y += Math.sin(t * 2 + i) * dt * 0.08;
      });
      if (!egypt && !soccer && !computer)
        modules.children.forEach((m, i) => {
          m.rotation.y += dt * (0.08 + (i % 5) * 0.015);
          if (i % 11) m.position.y += Math.sin(t + i) * dt * 0.04;
        });
      heart.scale.setScalar(1 + Math.sin(t * 2.2) * 0.035);
      lungs.scale.y = 1 + Math.sin(t * 0.9) * 0.08;
      guide.position.lerp(
        new THREE.Vector3(
          camera.position.x + 1.1,
          camera.position.y + 0.55,
          camera.position.z - 1.8,
        ),
        0.05,
      );
      guide.lookAt(camera.position);
      guide.rotation.z = t * 0.25;
      renderer.render(scene, camera);
    });
    const resize = () => {
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", resize);
    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      renderer.domElement.removeEventListener("click", requestLock);
      controls.dispose();
      renderer.dispose();
      host.replaceChildren();
    };
  }, [onLocked, onRegion, topic, worldPlan]);
  return <div ref={mount} className="immersive-scene" />;
}
