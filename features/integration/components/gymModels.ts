import * as THREE from "three";

export function addGymBox(
  parent: THREE.Object3D,
  width: number,
  height: number,
  depth: number,
  color: number,
  x: number,
  y: number,
  z: number,
  options?: { castShadow?: boolean; receiveShadow?: boolean },
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color }),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = options?.castShadow ?? true;
  mesh.receiveShadow = options?.receiveShadow ?? true;
  parent.add(mesh);
  return mesh;
}

function ellipsoid(
  parent: THREE.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 20, 14),
    new THREE.MeshStandardMaterial({ color }),
  );
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(
  parent: THREE.Object3D,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  color: number,
  x: number,
  y: number,
  z: number,
  materialProps?: { metalness?: number; roughness?: number },
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 18),
    new THREE.MeshStandardMaterial({
      color,
      metalness: materialProps?.metalness ?? 0.1,
      roughness: materialProps?.roughness ?? 0.6,
    }),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function joint(parent: THREE.Object3D, x: number, y: number, z: number) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

export function addGymCoach(scene: THREE.Scene) {
  const coach = joint(scene, 0, 0, -2.5);
  const jacket = 0x2a6e57;
  const fur = 0xac714b;
  const trim = 0xffedc9;

  // 얼굴과 운동복을 여러 도형으로 나눠 눈빛, 지퍼, 소매 띠를 표현합니다.
  ellipsoid(coach, jacket, 0, 1.02, 0, 0.49, 0.54, 0.33);
  addGymBox(coach, 0.035, 0.69, 0.025, trim, 0, 1.02, 0.327);
  addGymBox(coach, 0.075, 0.105, 0.035, 0xd1a855, 0, 1.31, 0.34);
  ellipsoid(coach, fur, 0, 1.79, 0, 0.49, 0.43, 0.4);
  ellipsoid(coach, 0xedb888, 0, 1.69, 0.331, 0.25, 0.155, 0.149);
  ellipsoid(coach, 0x43291e, 0, 1.755, 0.456, 0.081, 0.056, 0.057);
  const smile = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.103, 1.679, 0.463),
    new THREE.Vector3(0, 1.548, 0.484),
    new THREE.Vector3(0.103, 1.679, 0.463),
  );
  const smileMesh = new THREE.Mesh(
    new THREE.TubeGeometry(smile, 12, 0.013, 5, false),
    new THREE.MeshStandardMaterial({ color: 0x502e24 }),
  );
  coach.add(smileMesh);

  for (const side of [-1, 1]) {
    ellipsoid(coach, fur, side * 0.37, 2.12, -0.01, 0.17, 0.17, 0.105);
    ellipsoid(coach, 0xe0a17f, side * 0.38, 2.13, 0.073, 0.103, 0.105, 0.034);
    ellipsoid(coach, 0x291b17, side * 0.163, 1.873, 0.362, 0.054, 0.063, 0.03);
    ellipsoid(coach, 0xfffbeb, side * 0.163 - 0.016, 1.897, 0.387, 0.014, 0.015, 0.008);
    ellipsoid(coach, 0xdf8d74, side * 0.268, 1.738, 0.317, 0.072, 0.04, 0.024);
    ellipsoid(coach, 0x233d37, side * 0.205, 0.345, 0, 0.17, 0.29, 0.155);
    ellipsoid(coach, trim, side * 0.205, 0.105, 0.095, 0.181, 0.104, 0.25);
    ellipsoid(coach, 0xcebe9f, side * 0.205, 0.045, 0.095, 0.18, 0.042, 0.249);
  }

  // 어깨를 중심으로 회전시켜 손과 소매가 함께 인사하게 합니다.
  const leftArm = joint(coach, -0.4, 1.27, 0);
  const wavingArm = joint(coach, 0.4, 1.28, 0);
  for (const arm of [leftArm, wavingArm]) {
    ellipsoid(arm, jacket, 0, -0.19, 0, 0.153, 0.25, 0.143);
    ellipsoid(arm, trim, 0, -0.346, 0, 0.142, 0.05, 0.135);
    ellipsoid(arm, fur, 0, -0.44, 0, 0.124, 0.133, 0.108);
  }
  leftArm.rotation.z = -0.25;
  wavingArm.rotation.z = 2.15;
  return { coach, wavingArm };
}

export function addGymTreadmill(scene: THREE.Scene) {
  // 기구와 토끼를 같은 그룹에 두어 발과 벨트의 좌표를 맞춥니다.
  const treadmill = joint(scene, 2.35, 0, -1.83);
  treadmill.rotation.y = 0.91;
  addGymBox(treadmill, 1.35, 0.22, 2.38, 0x354440, 0, 0.17, 0);
  addGymBox(treadmill, 1.04, 0.032, 1.92, 0x172321, 0, 0.29, 0.06);
  addGymBox(treadmill, 1.24, 0.23, 0.36, 0x465b53, 0, 0.33, -1);
  for (const side of [-1, 1]) {
    addGymBox(treadmill, 0.09, 1.12, 0.09, 0x485d56, side * 0.57, 0.88, -0.91).rotation.x = -0.09;
    addGymBox(treadmill, 0.12, 0.09, 0.56, 0x273b35, side * 0.57, 1.4, -0.65);
  }
  addGymBox(treadmill, 0.72, 0.13, 0.32, 0x344842, 0, 1.5, -0.91).rotation.x = 0.26;
  addGymBox(treadmill, 0.34, 0.028, 0.17, 0x71ccc0, 0, 1.571, -0.88).rotation.x = 0.26;
  const beltMarks = Array.from({ length: 7 }, (_, index) =>
    addGymBox(treadmill, 0.93, 0.005, 0.014, 0x445451, 0, 0.309, -0.84 + index * 0.26, {
      castShadow: false,
    }),
  );

  const runner = joint(treadmill, 0, 0.307, 0.13);
  runner.rotation.y = Math.PI;
  const torso = joint(runner, 0, 0.65, 0);
  torso.rotation.x = 0.12;
  const shirt = 0xd9724b;
  const fur = 0xf7dfc5;
  const pants = 0x364d57;

  ellipsoid(torso, shirt, 0, 0.26, 0, 0.25, 0.33, 0.172);
  ellipsoid(torso, 0xffbc82, 0, 0.35, 0.166, 0.095, 0.099, 0.015);
  ellipsoid(torso, fur, 0, 0.69, 0.035, 0.258, 0.242, 0.224);
  ellipsoid(torso, 0x659592, 0, 0.785, 0.019, 0.262, 0.054, 0.226);
  ellipsoid(torso, 0xf7efdf, 0, 0.638, 0.207, 0.136, 0.093, 0.079);
  ellipsoid(torso, 0xae6966, 0, 0.665, 0.278, 0.034, 0.022, 0.02);
  ellipsoid(runner, fur, 0, 0.76, -0.12, 0.104, 0.096, 0.096);

  const limbs = [-1, 1].map((side) => {
    const ear = joint(torso, side * 0.129, 0.944, 0.015);
    ear.rotation.z = -side * 0.16;
    ellipsoid(ear, fur, 0, 0.096, 0, 0.069, 0.19, 0.061);
    ellipsoid(ear, 0xdb9c8e, 0, 0.096, 0.045, 0.039, 0.138, 0.019);
    ellipsoid(torso, 0x3d3027, side * 0.095, 0.711, 0.231, 0.029, 0.037, 0.016);
    ellipsoid(torso, 0xfffbeb, side * 0.095 - 0.008, 0.726, 0.243, 0.008, 0.01, 0.006);

    const arm = joint(torso, side * 0.225, 0.38, 0);
    ellipsoid(arm, shirt, 0, -0.101, 0, 0.083, 0.143, 0.079);
    const elbow = joint(arm, 0, -0.22, 0);
    elbow.rotation.x = -1.1;
    ellipsoid(elbow, fur, 0, -0.091, 0, 0.064, 0.117, 0.064);
    ellipsoid(elbow, fur, 0, -0.183, 0, 0.065, 0.071, 0.064);

    const hip = joint(runner, side * 0.123, 0.65, 0);
    ellipsoid(hip, pants, 0, -0.15, 0, 0.089, 0.193, 0.088);
    const knee = joint(hip, 0, -0.33, 0);
    ellipsoid(knee, pants, 0, -0.151, 0, 0.074, 0.185, 0.074);
    const ankle = joint(knee, 0, -0.33, 0);
    ellipsoid(ankle, 0xe0c194, 0, -0.046, 0.057, 0.083, 0.027, 0.144);
    ellipsoid(ankle, 0xf7f4e8, 0, -0.005, 0.06, 0.084, 0.062, 0.146);
    return { arm, hip, knee, ankle };
  });

  function animate(phaseTime: number) {
    // 두 발을 반 주기씩 어긋나게 놓고 디디는 동안 벨트와 같은 속도로 뒤로 보냅니다.
    const cycle = phaseTime * 1.7;
    const bounce = 0.036 * Math.cos(cycle * Math.PI * 4);
    torso.position.y = 0.65 + bounce;
    for (const [index, { arm, hip, knee, ankle }] of limbs.entries()) {
      const phase = (cycle + index * 0.5) % 1;
      const swing = Math.max(0, (phase - 0.54) / 0.46);
      const footHeight = 0.073 + Math.sin(swing * Math.PI) * 0.21;
      const footZ =
        phase < 0.54
          ? 0.27 - (0.54 * phase) / 0.54
          : -0.27 + (0.54 * (1 - Math.cos(swing * Math.PI))) / 2;
      hip.position.y = torso.position.y;
      // 발 위치와 다리 길이로 무릎 각도를 구해 신발이 벨트에 닿도록 합니다.
      const drop = hip.position.y - footHeight;
      const bend = Math.acos(Math.min(1, Math.hypot(drop, footZ) / 0.66));
      hip.rotation.x = -Math.atan2(footZ, drop) - bend;
      knee.rotation.x = 2 * bend;
      ankle.rotation.x = -hip.rotation.x - knee.rotation.x;
      arm.rotation.x = 0.57 * Math.cos(phase * Math.PI * 2);
    }
    beltMarks.forEach((mark, index) => {
      mark.position.z = -0.84 + ((index * 0.26 + phaseTime * 1.7) % 1.82);
    });
  }

  return {
    group: treadmill,
    animate,
    burstOrigin: new THREE.Vector3(2.35, 1.55, -1.83),
  };
}

// 2-bone IK 계산에 사용하는 임시 벡터 (프레임당 GC 할당 방지)
const ikDir = new THREE.Vector3();
const ikBendDir = new THREE.Vector3();
const ikElbow = new THREE.Vector3();
const ikSegDir = new THREE.Vector3();
const ikUpAxis = new THREE.Vector3(0, 1, 0);
const ikQuat = new THREE.Quaternion();

function solveTwoBoneIK(
  shoulder: THREE.Vector3,
  hand: THREE.Vector3,
  pole: THREE.Vector3,
  l1: number,
  l2: number,
  outElbow: THREE.Vector3,
) {
  ikDir.subVectors(hand, shoulder);
  const maxReach = l1 + l2 - 0.006;
  const minReach = Math.abs(l1 - l2) + 0.01;
  const d = THREE.MathUtils.clamp(ikDir.length(), minReach, maxReach);
  ikDir.normalize();

  // 팔꿈치 방향을 pole 벡터와 수직 성분으로 안정화합니다.
  ikBendDir.copy(pole).addScaledVector(ikDir, -pole.dot(ikDir));
  if (ikBendDir.lengthSq() < 1e-6) {
    ikBendDir.set(0, -1, 0);
  }
  ikBendDir.normalize();

  const cosAlpha = THREE.MathUtils.clamp(
    (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d),
    -1,
    1,
  );
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
  outElbow
    .copy(shoulder)
    .addScaledVector(ikDir, l1 * cosAlpha)
    .addScaledVector(ikBendDir, l1 * sinAlpha);
}

function orientLimbSegment(
  segment: THREE.Object3D,
  start: THREE.Vector3,
  end: THREE.Vector3,
) {
  segment.position.copy(start);
  ikSegDir.subVectors(end, start).normalize();
  ikQuat.setFromUnitVectors(ikUpAxis, ikSegDir);
  segment.quaternion.copy(ikQuat);
}

export function addGymBenchPress(scene: THREE.Scene) {
  const station = joint(scene, -2.45, 0, -1.55);
  station.rotation.y = -0.68;

  // 1. 고무 매트 및 벤치 프레스 프레임
  addGymBox(station, 1.65, 0.028, 2.35, 0x253530, 0, 0.014, 0.05, { castShadow: false });
  addGymBox(station, 1.73, 0.016, 2.43, 0x4f6f60, 0, 0.008, 0.05, { castShadow: false });

  const frameColor = 0x3d4f48;
  const padColor = 0x1e342c;
  const goldAccent = 0xd4a84f;

  // 벤치 메인 프레임 & 다리
  addGymBox(station, 0.1, 0.09, 1.38, frameColor, 0, 0.37, 0.14);
  addGymBox(station, 0.44, 0.06, 0.1, frameColor, 0, 0.05, -0.48);
  addGymBox(station, 0.48, 0.06, 0.1, frameColor, 0, 0.05, 0.72);
  addGymBox(station, 0.08, 0.36, 0.08, frameColor, 0, 0.21, -0.48);
  addGymBox(station, 0.08, 0.36, 0.08, frameColor, 0, 0.21, 0.72);

  // 등받이 패드 & 좌석 패드
  addGymBox(station, 0.34, 0.075, 0.92, padColor, 0, 0.46, -0.14);
  addGymBox(station, 0.36, 0.075, 0.36, padColor, 0, 0.46, 0.54);

  // 스쿼트/벤치 랙 기둥, J-컵 및 세이프티 바
  for (const side of [-1, 1]) {
    addGymBox(station, 0.1, 1.48, 0.1, frameColor, side * 0.56, 0.74, -0.56);
    addGymBox(station, 0.14, 0.06, 0.54, frameColor, side * 0.56, 0.05, -0.4);
    addGymBox(station, 0.11, 0.1, 0.12, goldAccent, side * 0.56, 0.96, -0.49);
    addGymBox(station, 0.07, 0.05, 0.52, 0x4b5f57, side * 0.56, 0.64, -0.28);
  }
  addGymBox(station, 1.2, 0.07, 0.08, frameColor, 0, 1.44, -0.56);

  // 2. 벤치에 누워 운동 중인 사람
  const lifter = joint(station, 0, 0, 0);
  const skin = 0xf2c6a5;
  const shirt = 0x284b63;
  const shorts = 0x1f2f38;
  const hair = 0x2b221e;
  const band = 0xc8e68c;
  const shoeMain = 0x2a6e57;
  const shoeSole = 0xeae3d2;

  // 골반 (좌석 패드 위)
  ellipsoid(lifter, shorts, 0, 0.56, 0.48, 0.175, 0.1, 0.15);

  // 바닥을 단단히 디딘 양다리 (레그 드라이브 자세)
  for (const side of [-1, 1]) {
    const hipPt = new THREE.Vector3(side * 0.12, 0.56, 0.51);
    const kneePt = new THREE.Vector3(side * 0.25, 0.43, 0.85);
    const anklePt = new THREE.Vector3(side * 0.26, 0.11, 0.88);

    const thigh = new THREE.Group();
    lifter.add(thigh);
    const thighLen = hipPt.distanceTo(kneePt);
    ellipsoid(thigh, shorts, 0, thighLen * 0.45, 0, 0.095, thighLen * 0.52, 0.09);
    orientLimbSegment(thigh, hipPt, kneePt);

    const shin = new THREE.Group();
    lifter.add(shin);
    const shinLen = kneePt.distanceTo(anklePt);
    ellipsoid(shin, skin, 0, shinLen * 0.48, 0, 0.068, shinLen * 0.52, 0.068);
    ellipsoid(shin, 0xf5f5ef, 0, shinLen * 0.86, 0, 0.064, 0.08, 0.064);
    orientLimbSegment(shin, kneePt, anklePt);

    // 매트에 닿은 운동화
    ellipsoid(lifter, shoeMain, side * 0.26, 0.075, 0.94, 0.082, 0.058, 0.135);
    ellipsoid(lifter, shoeSole, side * 0.26, 0.04, 0.94, 0.085, 0.025, 0.138);
  }

  // 상체(가슴 호흡·아치 애니메이션용 그룹)
  const chest = joint(lifter, 0, 0.59, 0.04);
  ellipsoid(chest, shirt, 0, 0, 0, 0.22, 0.125, 0.34);
  // 가슴 로고/라인 포인트
  addGymBox(chest, 0.2, 0.024, 0.08, 0xeef4ed, 0, 0.116, -0.06);
  for (const side of [-1, 1]) {
    ellipsoid(chest, shirt, side * 0.21, 0.02, -0.18, 0.088, 0.085, 0.095);
  }

  // 목과 머리 (벤치 상단에 기대어 위를 바라보는 자세)
  ellipsoid(lifter, skin, 0, 0.58, -0.32, 0.075, 0.075, 0.09);
  const head = joint(lifter, 0, 0.62, -0.45);
  ellipsoid(head, skin, 0, 0, 0, 0.145, 0.138, 0.165);
  // 머리 뒤쪽·윗부분 머리카락 & 연두색 스포츠 헤어밴드
  ellipsoid(head, hair, 0, -0.02, -0.055, 0.148, 0.132, 0.13);
  ellipsoid(head, band, 0, 0.025, -0.025, 0.15, 0.125, 0.042);

  // 표정 (눈, 볼 홍조, 힘주는 눈썹)
  const brows: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    ellipsoid(head, 0x241915, side * 0.054, 0.112, 0.025, 0.02, 0.015, 0.024);
    ellipsoid(head, 0xfffbeb, side * 0.054 - 0.005, 0.126, 0.02, 0.006, 0.005, 0.007);
    ellipsoid(head, 0xe5907b, side * 0.085, 0.088, -0.01, 0.032, 0.016, 0.022);
    const brow = addGymBox(head, 0.044, 0.01, 0.012, hair, side * 0.054, 0.128, 0.056);
    brows.push(brow);
  }
  ellipsoid(head, 0xa85b4d, 0, 0.105, -0.065, 0.032, 0.014, 0.012);

  // 3. 올림픽 바벨과 원판 세트
  const barbell = joint(lifter, 0, 1.12, -0.18);
  const shaft = cylinder(barbell, 0.02, 0.02, 2.04, 0xd8e0dd, 0, 0, 0, {
    metalness: 0.55,
    roughness: 0.28,
  });
  shaft.rotation.z = Math.PI / 2;

  for (const side of [-1, 1]) {
    const sleeve = cylinder(barbell, 0.027, 0.027, 0.28, 0xbec7c3, side * 0.88, 0, 0, {
      metalness: 0.5,
      roughness: 0.3,
    });
    sleeve.rotation.z = Math.PI / 2;

    // 20kg 딥그린 범퍼 플레이트
    const plate20 = cylinder(barbell, 0.235, 0.235, 0.052, 0x1f5c48, side * 0.77, 0, 0, {
      metalness: 0.12,
      roughness: 0.55,
    });
    plate20.rotation.z = Math.PI / 2;

    // 10kg 차콜 플레이트
    const plate10 = cylinder(barbell, 0.185, 0.185, 0.04, 0x2b3632, side * 0.83, 0, 0, {
      metalness: 0.18,
      roughness: 0.5,
    });
    plate10.rotation.z = Math.PI / 2;

    // 5kg 골드 포인트 플레이트 & 조임쇠 칼라
    const plate5 = cylinder(barbell, 0.135, 0.135, 0.028, goldAccent, side * 0.875, 0, 0, {
      metalness: 0.35,
      roughness: 0.35,
    });
    plate5.rotation.z = Math.PI / 2;

    const collar = cylinder(barbell, 0.042, 0.042, 0.032, 0x9aa8a2, side * 0.915, 0, 0, {
      metalness: 0.45,
      roughness: 0.35,
    });
    collar.rotation.z = Math.PI / 2;
  }

  // 4. 양팔 2-Bone IK 세그먼트 생성 (어깨 → 팔꿈치 → 바벨 그립)
  const L1 = 0.29;
  const L2 = 0.28;
  const arms = ([-1, 1] as const).map((side) => {
    const upperGroup = new THREE.Group();
    lifter.add(upperGroup);
    ellipsoid(upperGroup, shirt, 0, L1 * 0.24, 0, 0.068, L1 * 0.28, 0.068);
    ellipsoid(upperGroup, skin, 0, L1 * 0.62, 0, 0.058, L1 * 0.42, 0.058);

    const foreGroup = new THREE.Group();
    lifter.add(foreGroup);
    ellipsoid(foreGroup, skin, 0, L2 * 0.46, 0, 0.052, L2 * 0.48, 0.052);
    // 손목 스트랩 & 그립 손
    ellipsoid(foreGroup, shoeMain, 0, L2 * 0.84, 0, 0.056, 0.04, 0.056);
    ellipsoid(foreGroup, skin, 0, L2, 0, 0.052, 0.048, 0.058);

    return { side, upperGroup, foreGroup };
  });

  // 5. 락아웃 시 반짝이는 연두색 펄스 링 효과
  const pulseMaterial = new THREE.MeshBasicMaterial({
    color: 0xc8e68c,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.23, 28), pulseMaterial);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.set(0, 1.15, -0.18);
  lifter.add(pulseRing);

  const shoulderPos = new THREE.Vector3();
  const handPos = new THREE.Vector3();
  const poleVec = new THREE.Vector3();

  function animate(phaseTime: number) {
    const cycleDuration = 2.6;
    const totalCycles = phaseTime / cycleDuration;
    const p = totalCycles % 1;

    // 0~0.44: 내려오기 / 0.44~0.52: 가슴 터치 / 0.52~0.88: 힘차게 밀어올리기 / 0.88~1.0: 락아웃
    let lift: number; // 1 = top lockout, 0 = bottom chest touch
    if (p < 0.44) {
      const t = p / 0.44;
      lift = 1 - (0.5 - 0.5 * Math.cos(Math.PI * t));
    } else if (p < 0.52) {
      lift = 0;
    } else if (p < 0.88) {
      const t = (p - 0.52) / 0.36;
      const smooth = 0.5 - 0.5 * Math.cos(Math.PI * t);
      // 중간 스티킹 포인트에서 살짝 힘을 주는 듯한 미세 탄력 곡선
      lift = Math.min(1, smooth * 0.94 + Math.pow(t, 2.1) * 0.06);
    } else {
      lift = 1;
    }

    const barY = THREE.MathUtils.lerp(0.75, 1.13, lift);
    const barZ = THREE.MathUtils.lerp(-0.08, -0.2, lift);
    barbell.position.set(0, barY, barZ);

    // 내려갈 때 미세한 가슴 아치 & 흉곽 호흡 + 눈썹 긴장감
    const effort = 1 - lift;
    const chestArch = effort * 0.025;
    chest.position.y = 0.59 + chestArch;
    chest.scale.y = 1 + effort * 0.06;
    brows[0].rotation.y = -effort * 0.25;
    brows[1].rotation.y = effort * 0.25;

    for (const { side, upperGroup, foreGroup } of arms) {
      shoulderPos.set(side * 0.23, 0.62 + chestArch, -0.16);
      handPos.set(side * 0.39, barY, barZ);
      poleVec.set(side * 0.72, -0.35, 0.55);
      solveTwoBoneIK(shoulderPos, handPos, poleVec, L1, L2, ikElbow);
      orientLimbSegment(upperGroup, shoulderPos, ikElbow);
      orientLimbSegment(foreGroup, ikElbow, handPos);
    }

    // 락아웃 구간(p >= 0.86)에서 링이 부드럽게 퍼지며 사라집니다.
    if (p >= 0.86) {
      const ringT = (p - 0.86) / 0.14;
      const scale = 1 + ringT * 1.45;
      pulseRing.scale.set(scale, scale, 1);
      pulseRing.position.set(0, barY + 0.02, barZ);
      pulseMaterial.opacity = Math.sin(ringT * Math.PI) * 0.45;
    } else {
      pulseMaterial.opacity = 0;
    }

    return { reps: Math.floor(totalCycles) + 1 };
  }

  return {
    group: station,
    animate,
    worldAnchor: new THREE.Vector3(-2.45, 1.35, -1.55),
  };
}

export function addGymAtmosphere(scene: THREE.Scene) {
  // 1. 창문에서 실내 바닥으로 비치는 은은한 햇살 기둥
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff8d6,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam1 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.8), beamMat);
  beam1.position.set(2.4, 2.2, -3.1);
  beam1.rotation.set(0.42, -0.35, 0.22);
  scene.add(beam1);

  const beam2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.2), beamMat);
  beam2.position.set(3.4, 2.3, -3.4);
  beam2.rotation.set(0.38, -0.25, 0.18);
  scene.add(beam2);

  // 2. 실내 공기 중에 떠다니는 따뜻한 빛 입자(먼지/햇살 모트)
  const moteCount = 56;
  const motePos = new Float32Array(moteCount * 3);
  const moteBase = new Float32Array(moteCount * 3);
  const motePhase = new Float32Array(moteCount);

  for (let i = 0; i < moteCount; i++) {
    // 결정론적 의사난수로 SSR/CSR 간 변동 없이 균일 배치
    const h1 = ((i * 73 + 19) % 100) / 100;
    const h2 = ((i * 41 + 53) % 100) / 100;
    const h3 = ((i * 97 + 11) % 100) / 100;
    const x = -4.4 + h1 * 8.8;
    const y = 0.45 + h2 * 3.6;
    const z = -4.2 + h3 * 6.8;
    moteBase[i * 3] = x;
    moteBase[i * 3 + 1] = y;
    moteBase[i * 3 + 2] = z;
    motePos[i * 3] = x;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = z;
    motePhase[i] = i * 0.65;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xf7f2c6,
    size: 0.065,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // 3. 캐릭터 클릭·응원 버튼 시 터지는 에너지 파티클 버스트
  const burstCount = 28;
  const burstPos = new Float32Array(burstCount * 3);
  const burstVel = new Float32Array(burstCount * 3);
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({
    color: 0xc8e68c,
    size: 0.11,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const burstPoints = new THREE.Points(burstGeo, burstMat);
  burstPoints.visible = false;
  scene.add(burstPoints);

  let burstAge = 99;
  const burstDuration = 1.1;

  function triggerBurst(origin: THREE.Vector3) {
    burstAge = 0;
    burstPoints.visible = true;
    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * Math.PI * 2;
      const speed = 0.7 + ((i * 29) % 10) * 0.12;
      const up = 1.5 + ((i * 17) % 10) * 0.18;
      burstPos[i * 3] = origin.x;
      burstPos[i * 3 + 1] = origin.y;
      burstPos[i * 3 + 2] = origin.z;
      burstVel[i * 3] = Math.cos(angle) * speed;
      burstVel[i * 3 + 1] = up;
      burstVel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    burstGeo.attributes.position.needsUpdate = true;
  }

  function animate(elapsed: number, dt: number, reducedMotion: boolean) {
    if (!reducedMotion) {
      for (let i = 0; i < moteCount; i++) {
        const ph = motePhase[i];
        motePos[i * 3] = moteBase[i * 3] + Math.sin(elapsed * 0.45 + ph) * 0.16;
        motePos[i * 3 + 1] = moteBase[i * 3 + 1] + Math.cos(elapsed * 0.6 + ph) * 0.12;
        motePos[i * 3 + 2] = moteBase[i * 3 + 2] + Math.sin(elapsed * 0.35 + ph * 0.7) * 0.12;
      }
      moteGeo.attributes.position.needsUpdate = true;
    }

    if (burstAge < burstDuration) {
      burstAge += dt;
      const progress = Math.min(1, burstAge / burstDuration);
      for (let i = 0; i < burstCount; i++) {
        burstPos[i * 3] += burstVel[i * 3] * dt;
        burstPos[i * 3 + 1] += burstVel[i * 3 + 1] * dt;
        burstPos[i * 3 + 2] += burstVel[i * 3 + 2] * dt;
        burstVel[i * 3 + 1] -= 3.2 * dt;
      }
      burstGeo.attributes.position.needsUpdate = true;
      burstMat.opacity = (1 - progress) * 0.92;
      if (progress >= 1) {
        burstPoints.visible = false;
      }
    }
  }

  return { triggerBurst, animate };
}
