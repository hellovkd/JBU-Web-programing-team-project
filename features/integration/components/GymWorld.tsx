"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  addGymAtmosphere,
  addGymBenchPress,
  addGymBox,
  addGymCoach,
  addGymTreadmill,
} from "./gymModels";

type CheerTarget = "bench" | "treadmill" | "coach";

const CHEER_MESSAGES: Record<CheerTarget, string> = {
  bench: "우와, 응원 덕분에 벤치프레스 파워 업! 근성장엔 운동 후 탄단지 기록이 필수예요.",
  treadmill: "유산소 페이스 최고네요! 일일 소비 칼로리(TDEE)도 제가 계산해 드릴게요.",
  coach: "저 곰 코치도 같이 화이팅할게요! 오늘 목표 칼로리와 단백질을 꼭 챙겨봐요.",
};

// 실제 3D 공간과 카메라를 만들고, 대화 UI와 응원 HUD는 키보드로도 이용할 수 있게 HTML로 표시합니다.
export function GymWorld() {
  const container = useRef<HTMLDivElement>(null);
  const speech = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const fallback = useRef<HTMLParagraphElement>(null);
  const triggerCheerRef = useRef<((target: CheerTarget) => void) | null>(null);

  const [dialogue, setDialogue] = useState(0);
  const [cheerMessage, setCheerMessage] = useState<string | null>(null);
  const [benchReps, setBenchReps] = useState(1);

  useEffect(() => {
    const element = container.current;
    const bubble = speech.current;
    const hudEl = hud.current;
    if (!element) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      if (bubble) bubble.hidden = false;
      if (fallback.current) fallback.current.hidden = false;
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0xe8f2e6);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe8f2e6);
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 1.65, 9);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x82745a, 2.2));
    const sunlight = new THREE.DirectionalLight(0xfffdf6, 2.1);
    sunlight.position.set(4, 8, 5);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    sunlight.shadow.camera.left = -6;
    sunlight.shadow.camera.right = 6;
    sunlight.shadow.camera.top = 6;
    sunlight.shadow.camera.bottom = -6;
    sunlight.shadow.camera.near = 1;
    sunlight.shadow.camera.far = 20;
    sunlight.shadow.bias = -0.0008;
    scene.add(sunlight);

    // 단순한 입체 도형으로 방과 운동기구를 만들어 어느 방향에서도 공간이 유지됩니다.
    function box(
      width: number,
      height: number,
      depth: number,
      color: number,
      x: number,
      y: number,
      z: number,
      options?: { castShadow?: boolean; receiveShadow?: boolean },
    ) {
      return addGymBox(scene, width, height, depth, color, x, y, z, options);
    }

    box(12, 0.2, 11.55, 0x9c765b, 0, -0.1, 0.675, { castShadow: false, receiveShadow: true });
    box(12, 5, 0.2, 0xe7e7db, 0, 2.5, -5, { castShadow: false, receiveShadow: true });
    box(0.2, 5, 16, 0xdbe5d8, -6, 2.5, 0, { castShadow: false, receiveShadow: true });
    box(0.2, 5, 16, 0xdbe5d8, 6, 2.5, 0, { castShadow: false, receiveShadow: true });
    box(12, 0.15, 16, 0xf5f2e8, 0, 5, 0, { castShadow: false, receiveShadow: false });
    box(4.3, 0.05, 2.4, 0x638a72, 0, 0.03, 0.3, { castShadow: false, receiveShadow: true });

    // 뒷벽의 거울과 수납장을 만들어 운동 공간을 구분합니다.
    box(4.2, 2.2, 0.12, 0x42564e, -2.8, 2.9, -4.85);
    box(4, 2, 0.14, 0xb8d9db, -2.8, 2.9, -4.77, { castShadow: false });
    box(0.08, 2, 0.15, 0xe9f2ed, -2.8, 2.9, -4.68, { castShadow: false });
    box(3, 2, 0.1, 0xaad7e7, 3.2, 3, -4.87, { castShadow: false });
    box(0.1, 2, 0.15, 0xffffff, 3.2, 3, -4.8, { castShadow: false });
    box(3, 0.1, 0.15, 0xffffff, 3.2, 3, -4.8, { castShadow: false });
    box(2.3, 0.15, 0.65, 0x394b45, -3.5, 0.75, -3.65);
    box(2.3, 0.15, 0.65, 0x394b45, -3.5, 1.3, -3.65);
    box(0.12, 1.4, 0.6, 0x394b45, -4.5, 0.7, -3.65);
    box(0.12, 1.4, 0.6, 0x394b45, -2.5, 0.7, -3.65);

    // 손잡이와 양쪽 원판을 갖춘 덤벨을 선반에 올립니다.
    for (let i = 0; i < 4; i++) {
      const x = -4.25 + i * 0.5;
      box(0.3, 0.07, 0.07, 0xaab6ae, x, 1.45, -3.65);
      box(0.08, 0.22, 0.22, 0x303b37, x - 0.15, 1.45, -3.65);
      box(0.08, 0.22, 0.22, 0x303b37, x + 0.15, 1.45, -3.65);
    }

    // 양옆에 러닝머신 토끼와 벤치프레스 회원을 배치해 입구에서 코치까지의 통로를 남깁니다.
    const treadmill = addGymTreadmill(scene);
    const benchPress = addGymBenchPress(scene);
    const atmosphere = addGymAtmosphere(scene);

    // 입구 주변을 벽으로 채워 문이 닫혀 있는 동안 어느 화면 비율에서도 내부가 보이지 않게 합니다.
    const doorZ = 6.5;
    const facade = 0xb0bca9;
    const frameColor = 0x354e41;
    box(22, 0.18, 7, 0xc5b39d, 0, -0.09, 9.95, { castShadow: false, receiveShadow: true });
    box(4, 2.9, 0.34, facade, 0, 4.95, doorZ);
    box(4.32, 0.19, 0.4, frameColor, 0, 3.59, doorZ);
    const doors: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      box(9, 6.4, 0.34, facade, side * 6.5, 3.2, doorZ);
      box(0.17, 3.6, 0.38, frameColor, side * 2.055, 1.8, doorZ);
      box(8.8, 0.17, 0.37, 0x7a8e7b, side * 6.55, 0.085, doorZ + 0.035);
      const door = new THREE.Group();
      door.position.set(side * 2, 0, doorZ);
      addGymBox(door, 2, 3.5, 0.13, 0x466e58, -side, 1.75, 0);
      // 유리처럼 보이는 불투명 패널을 양쪽에 넣어 실내를 가립니다.
      for (const face of [-1, 1]) {
        addGymBox(door, 1.6, 1.96, 0.035, 0x294d3d, -side, 2.25, 0.075 * face);
        addGymBox(door, 1.46, 1.82, 0.024, 0x9bc2b6, -side, 2.25, 0.1 * face);
        addGymBox(door, 1.45, 0.63, 0.032, 0x395e49, -side, 0.59, 0.078 * face);
        addGymBox(door, 0.095, 0.42, 0.16, 0xd8bf79, -side * 1.77, 1.43, 0.12 * face);
      }
      scene.add(door);
      doors.push(door);
    }

    const { coach, wavingArm } = addGymCoach(scene);

    const resize = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      // 세로 화면에서는 시야각을 적정선으로 넓혀 천장이 과도하게 차지하지 않게 코치와 기구를 담습니다.
      camera.fov =
        width < 600 || camera.aspect < 0.85
          ? Math.min(74, THREE.MathUtils.radToDeg(2 * Math.atan(0.58 / camera.aspect)))
          : 48;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const speechAnchor = new THREE.Vector3();
    const entrance = (elapsed: number, start: number, end: number) =>
      THREE.MathUtils.smoothstep(elapsed, start, end);

    const pointerNdc = new THREE.Vector2(0, 0);
    const targetParallax = { x: 0, y: 0 };
    const currentParallax = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const interactiveTargets: Array<{ root: THREE.Object3D; key: CheerTarget }> = [
      { root: benchPress.group, key: "bench" },
      { root: treadmill.group, key: "treadmill" },
      { root: coach, key: "coach" },
    ];

    let boostTarget: CheerTarget | null = null;
    let boostTimer = 0;
    let benchPhaseTime = 0;
    let runnerPhaseTime = 0;
    let coachWaveBoost = 0;
    let lastReportedReps = 1;
    let isInside = false;

    const activateCheer = (target: CheerTarget) => {
      boostTarget = target;
      boostTimer = 3.6;
      if (target === "bench") {
        atmosphere.triggerBurst(benchPress.worldAnchor);
      } else if (target === "treadmill") {
        atmosphere.triggerBurst(treadmill.burstOrigin);
      } else {
        atmosphere.triggerBurst(new THREE.Vector3(0, 1.9, -2.5));
      }
      setCheerMessage(CHEER_MESSAGES[target]);
    };
    triggerCheerRef.current = activateCheer;

    const pickHitTarget = (clientX: number, clientY: number): CheerTarget | null => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(
        interactiveTargets.map((entry) => entry.root),
        true,
      );
      if (!hits.length) return null;
      let cursor: THREE.Object3D | null = hits[0].object;
      while (cursor) {
        const match = interactiveTargets.find((entry) => entry.root === cursor);
        if (match) return match.key;
        cursor = cursor.parent;
      }
      return null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetParallax.x = THREE.MathUtils.clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1,
      );
      targetParallax.y = THREE.MathUtils.clamp(
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
        -1,
        1,
      );
      if (isInside) {
        element.style.cursor = pickHitTarget(event.clientX, event.clientY) ? "pointer" : "";
      }
    };

    const handlePointerLeave = () => {
      targetParallax.x = 0;
      targetParallax.y = 0;
      element.style.cursor = "";
    };

    const handleClick = (event: MouseEvent) => {
      if (!isInside) return;
      const hit = pickHitTarget(event.clientX, event.clientY);
      if (hit) activateCheer(hit);
    };

    element.addEventListener("pointermove", handlePointerMove);
    element.addEventListener("pointerleave", handlePointerLeave);
    element.addEventListener("click", handleClick);

    const started = performance.now();
    let prevNow = started;
    let frame = 0;

    function render(now: number) {
      const dt = Math.min(0.05, Math.max(0, (now - prevNow) / 1000));
      prevNow = now;
      const elapsed = (now - started) / 1000;
      const reducedMotion = motionPreference.matches;

      // 문이 먼저 열리고, 충분히 벌어졌을 때 카메라가 문틀을 통과합니다.
      const open = reducedMotion ? 1 : entrance(elapsed, 0.6, 1.85);
      const walk = reducedMotion ? 1 : entrance(elapsed, 1.32, 3.05);
      doors[0].rotation.y = open * Math.PI * 0.48;
      doors[1].rotation.y = -open * Math.PI * 0.48;

      if (reducedMotion) {
        currentParallax.x = 0;
        currentParallax.y = 0;
      } else {
        const damp = 1 - Math.exp(-5 * dt);
        currentParallax.x += (targetParallax.x - currentParallax.x) * damp;
        currentParallax.y += (targetParallax.y - currentParallax.y) * damp;
      }

      camera.position.set(
        currentParallax.x * 0.26 * walk,
        1.65 - currentParallax.y * 0.09 * walk,
        9 - 4.2 * walk,
      );
      camera.lookAt(0, camera.aspect < 0.85 ? 1.15 : 1.35, -2.5);

      if (boostTimer > 0) {
        boostTimer = Math.max(0, boostTimer - dt);
        if (boostTimer === 0) boostTarget = null;
      }
      const boostFactor = boostTimer > 0 ? Math.min(1, boostTimer / 1.2) : 0;

      if (!reducedMotion) {
        const benchSpeed = boostTarget === "bench" ? 1 + 0.48 * boostFactor : 1;
        const runnerSpeed = boostTarget === "treadmill" ? 1 + 0.45 * boostFactor : 1;
        benchPhaseTime += dt * benchSpeed;
        runnerPhaseTime += dt * runnerSpeed;
        coachWaveBoost = boostTarget === "coach" ? boostFactor : 0;
      }

      const motionTime = reducedMotion ? 0 : elapsed;
      coach.position.y = (1 - Math.cos(motionTime * 2)) * 0.015;
      wavingArm.rotation.z =
        2.15 + Math.sin(motionTime * (3 + coachWaveBoost * 4)) * (0.22 + coachWaveBoost * 0.14);

      treadmill.animate(reducedMotion ? 0 : runnerPhaseTime);
      const benchState = benchPress.animate(reducedMotion ? 0 : benchPhaseTime);
      if (benchState.reps !== lastReportedReps) {
        lastReportedReps = benchState.reps;
        setBenchReps(benchState.reps);
      }

      atmosphere.animate(elapsed, dt, reducedMotion);
      renderer.render(scene, camera);

      const inside = camera.position.z < doorZ - 0.35;
      isInside = inside;
      if (bubble) {
        const hideSpeech = !inside;
        if (bubble.hidden !== hideSpeech) bubble.hidden = hideSpeech;
        if (inside) {
          speechAnchor.set(coach.position.x, 2.42, coach.position.z).project(camera);
          bubble.style.setProperty("--speech-top", `${((1 - speechAnchor.y) * 50).toFixed(2)}%`);
        }
      }
      if (hudEl && hudEl.hidden === inside) {
        hudEl.hidden = !inside;
      }

      frame = requestAnimationFrame(render);
    }

    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      triggerCheerRef.current = null;
      observer.disconnect();
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerleave", handlePointerLeave);
      element.removeEventListener("click", handleClick);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      if (bubble) bubble.hidden = false;
      if (hudEl) hudEl.hidden = false;
    };
  }, []);

  const activeSpeech =
    cheerMessage ??
    (dialogue === 0
      ? "어서 와요! 같이 식사 목표를 정해 볼까요?"
      : "좋아요! 몇 가지 정보를 알려주면 하루 목표를 계산해 드릴게요.");

  return (
    <section className="world-container" aria-label="곰 코치의 운동 공간">
      <div ref={container} className="world-canvas" aria-hidden="true" />

      <div ref={hud} className="world-hud" hidden>
        <span className="world-hud-pill">벤치프레스 60kg · {benchReps}회째</span>
        <button
          type="button"
          className="secondary-button world-cheer-btn"
          onClick={() => triggerCheerRef.current?.("bench")}
        >
          응원 보내기
        </button>
      </div>

      {/* 대사는 코치 위에, 선택 버튼은 화면 끝에 두어 움직이는 캐릭터가 가려지지 않게 합니다. */}
      <div ref={speech} className="world-dialogue" hidden>
        <p className="world-speaker">곰 코치</p>
        <p className="world-message" aria-live="polite">
          {activeSpeech}
        </p>
        <p ref={fallback} hidden role="status">
          3D 화면을 표시할 수 없지만 아래 버튼으로 계속할 수 있어요.
        </p>
      </div>

      <div className="world-actions">
        {dialogue === 0 ? (
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              setCheerMessage(null);
              setDialogue(1);
            }}
          >
            좋아요, 시작해요
          </button>
        ) : (
          <Link className="primary-button" href="/register">
            회원가입하기
          </Link>
        )}
        <Link className="secondary-button" href="/login">
          로그인
        </Link>
      </div>
    </section>
  );
}
