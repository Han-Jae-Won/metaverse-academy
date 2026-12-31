"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Vector3, type Group, type PerspectiveCamera } from "three";
import { walkerAt } from "./materials";
import { wallBehind } from "./layout";
import { useTimeOfDay } from "@/lib/timeOfDay";
import { useStore, type PanelId } from "@/lib/store";
import { Avatar } from "./Avatar";
import { myPos, peerPositions, usePeers } from "@/lib/multiplayer";
import { LANDMARKS, viewDir, viewPoint } from "@/lib/landmarks";
import { ANIMALS, penCamera, penViewPoint } from "@/lib/animals";
import { LIFE_ENTRY, PENS, SPOTS, SHARE_ENTRY } from "./layout";
import { SHAPES } from "@/lib/world/shapes";
import { modelTop } from "./shapeKit";
import { myEmotes } from "@/lib/shop";
import { useGardenWalk } from "@/lib/gardenWalk";
import { POND_ENTRY } from "@/lib/mindGarden";
import { useFireworks } from "@/lib/fireworks";
import { reducedMotion } from "@/lib/motion";
import { Pet } from "./Pet";
import { nearestMonster } from "./Monsters";
import { CHASE, endTrip, rideHome, rideToLandmark, trip, useTrip, tripPoint, TripVehicle, type Trip } from "./Trip";
import { HUBS, zoneAt } from "@/lib/world/map";
import { BUILDINGS, CAMPFIRE_POS, FISHING_ENTRY, FISHING_SEATS, GUESTBOOK_POS, INTERACT_DISTANCE, STUDY_ZONE_POS, doorPoint, resolveCollision } from "./layout";
import { doorAhead, outside, touches, type Door } from "./doors";
import { usePhoto } from "./PhotoBooth";
import { BAND_ENTRY, BAND_SEATS, BOOK_ENTRY, FESTIVAL_ENTRY, LAB_ENTRY, MY_HOUSE_ENTRY, PIZZA_ENTRY, RETRO_ENTRY } from "./villagePlan";
import { currentFocusStatus, useStudy } from "@/lib/study";
import { TEE_RINGS, ballAt, clubAngle, golf, isGolf, nextHole, stance, useLeisure } from "@/lib/leisure";
import { GOLF_ENTRY, bounce, onTrampoline } from "@/lib/park";
import { tap } from "@/lib/ambient";
import { soundState, walk } from "@/lib/soundscape";
import { riding, useRides } from "@/lib/rides";
import { pushOut } from "@/lib/traffic";
import { BOARD, CLEANUP_ENTRY, SNORKEL_ENTRY, SUB_ENTRY, SURF_ENTRY, SURF_SPOT, SWIM_ENTRY, SWIM_SPOT, landing, stepBoat } from "@/lib/sea";
import { boat, sub, surf, useSea } from "@/lib/seaPlay";
import { myCar, useDrive } from "@/lib/drive";
import { DrivenCar, besideMyCar, drive } from "./MyCar";
import { lookOut } from "./Rider";
import { DECK_Y, SailBoat, rock } from "./Boat";
import { Board, surfer } from "./Surf";
import { SnorkelGear, snorkelPose } from "./Snorkel";
import { swimPose } from "./Swim";
import { Submarine, clearView, diveView, subPose } from "./DeepSea";
import { Held } from "./BandStage";
import { heldInstrument, strike, useBand } from "@/lib/band";
import { BAND_POS } from "@/lib/bandNotes";
import { useStory } from "@/lib/story";
import { VILLAGERS, isAshore } from "@/lib/storyChapters";
import { DINOBOOK_ENTRY, DINOSAURS, FOSSIL_ENTRY, NEST_ENTRY } from "@/lib/dinosaurs";
import { tracksOf } from "@/lib/dinoNest";
import { today } from "@/lib/store-parts/days";
import { tracksToday, useDino } from "@/lib/dinoPlay";
import { windowLock } from "@/lib/windowLock";

/** Shared between the ground (click-to-move) and the player. */
export const moveTarget: { current: [number, number] | null } = { current: null };
/** Touch stick input, -1..1 (y down = toward the camera). */
/** `run` is on while the stick is pulled past its rim; `touch` marks a touch screen, which has no Shift key. */
export const joystick = { x: 0, y: 0, run: false, touch: false };
/** On touch screens, tapping a spot farther than this makes you run there. */
const RUN_DISTANCE = 10;
/** Set to jump the player somewhere (quick travel); consumed on the next frame. */
export const teleportRequest: { current: [number, number] | null } = { current: null };

/** While set, a player standing still turns to look at this point (an animal saying hello). */
export const faceRequest: { current: [number, number] | null } = { current: null };

export const NOTICE_BOARD: [number, number] = [3.5, 8];
export const SPAWN: [number, number] = [0, 13];

const WALK = 5.5;
const RUN = 10;
/** Close behind the walker, near eye level, so the horizon and the hills are in the picture. */
const CAM_OFFSET = new Vector3(0, 4.7, 11.2);
/** Used instead while a building stands between that camera and the walker. */
const CAM_OVER = new Vector3(0, 13.5, 9.5);
/** Pulled back near landmarks so the whole monument fits on screen. */
const CAM_FAR_BACK = 30;
const CAM_FAR_UP = 16;

const farOffset = new Vector3();
const tmpV = new Vector3();
const lookAt = new Vector3();

function isTyping() {
  const el = document.activeElement;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable);
}

export function Player() {
  const group = useRef<Group>(null);
  const keys = useRef<Record<string, boolean>>({});
  const speed = useRef(0);
  const pos = useRef<[number, number]>([...SPAWN]);
  const heading = useRef(Math.PI); // facing -z
  const { camera, gl, scene } = useThree();
  const camTarget = useRef(new Vector3());
  const camOffset = useRef(CAM_OFFSET.clone());
  const camLook = useRef(new Vector3(0, 2.1, -3));
  const steerYaw = useRef<[number, number] | null>(null);
  const boarded = useRef<Trip | null>(null);
  const seat = useRef<[number, number] | null>(null);
  const golfing = useRef(false);
  const club = useRef(0);
  const air = useRef<{ t: number; n: number } | null>(null);
  const surfing = useRef(false);
  const diving = useRef(false);
  const surfLook = useRef(3);
  const snapView = useRef(false);
  const parkTurn = useRef(0);
  /** The door you walked in by, until you come out again. */
  const enteredBy = useRef<Door | null>(null);
  /** Set on coming out, until you let go of the keys or stick, so a held key does not take you straight back in. */
  const justOut = useRef(false);

  const name = useStore((s) => s.name);
  const color = useStore((s) => s.bodyColor);
  const hat = useStore((s) => s.hat);
  const look = useStore((s) => s.look);
  const emote = useStore((s) => s.emote);
  const studyMode = useStudy((s) => s.mode);
  const studyEndAt = useStudy((s) => s.endAt);
  const studySubject = useStudy((s) => s.subject);
  const [studyTick, setStudyTick] = useState(() => Date.now());
  useEffect(() => {
    if (studyMode !== "study") return;
    const t = setInterval(() => setStudyTick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [studyMode]);
  const myStatus = currentFocusStatus(useStudy.getState(), studyTick);
  void studyEndAt;
  void studySubject;
  const myBubble = usePeers((s) => {
    const last = s.chat.findLast((c) => c.from === s.myId);
    return last && Date.now() - last.at < 6000 ? last : null;
  });
  const [, force] = useState(0);
  useEffect(() => {
    if (!myBubble) return;
    const t = setTimeout(() => force((n) => n + 1), 6000 - (Date.now() - myBubble.at));
    return () => clearTimeout(t);
  }, [myBubble]);

  useEffect(() => {
    // Test hook: /campus?debug=1 exposes the store and player position for automated checks.
    if (new URLSearchParams(window.location.search).has("debug")) {
      Object.assign(window, { __academy: {
          store: useStore,
          // e.g. time.getState().setMode("sunset") for screenshots
          time: useTimeOfDay,
          trip,
          golf,
          leisure: useLeisure,
          sea: useSea,
          boat,
          car: myCar,
          drive: useDrive,
          // rides.to("eiffel"), rides.home(); rides.now.car = "bus" picks the vehicle
          rides: { now: riding, choose: useRides, craft: useTrip, places: LANDMARKS, to: (id: string) => rideToLandmark(LANDMARKS.find((l) => l.id === id)!), home: rideHome },
          surf,
          sub,
          sound: soundState,
          pos,
          gl,
          scene,
          // screen-space direction of a ground step, for movement tests
          project: (a: [number, number], b: [number, number]) => {
            const pa = new Vector3(a[0], 0, a[1]).project(camera);
            const pb = new Vector3(b[0], 0, b[1]).project(camera);
            const x = pb.x - pa.x,
              y = pb.y - pa.y;
            const n = Math.hypot(x, y) || 1;
            return [+(x / n).toFixed(2), +(y / n).toFixed(2)];
          }, teleport: (x: number, z: number) => (pos.current = [x, z]) } });
    }
    const down = (e: KeyboardEvent) => {
      if (isTyping()) return;
      const st = useStore.getState();
      if (st.panel) {
        if (e.key === "Escape" && !windowLock.current) st.setPanel(null);
        return;
      }
      keys.current[e.code] = true;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        moveTarget.current = null;
      }
      if (e.code === "KeyE" && st.nearby) st.setPanel(st.nearby);
      const n = /^Digit([1-9])$/.exec(e.code);
      if (n) {
        const list = myEmotes(st.owned);
        const pick = list[Number(n[1]) - 1];
        if (pick) st.playEmote(pick);
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const blur = () => (keys.current = {});
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    walkerAt.value = 0;
    const st = useStore.getState();
    const k = keys.current;
    let farTap = false;
    if (teleportRequest.current) {
      const [tx, tz] = teleportRequest.current;
      const far = Math.hypot(tx - camTarget.current.x, tz - camTarget.current.z) > 30;
      pos.current = [tx, tz];
      // do not sweep the camera across the sea
      if (far) camTarget.current.set(tx, 0, tz);
      snapView.current = far;
      teleportRequest.current = null;
      if (useSea.getState().sailing) useSea.setState({ sailing: false });
      if (useDrive.getState().driving) useDrive.setState({ driving: false });
      moveTarget.current = null;
      const l = LANDMARKS.find((x) => {
        const [vx, vz] = viewPoint(x);
        return Math.hypot(vx - pos.current[0], vz - pos.current[1]) < 0.5;
      });
      const dino = DINOSAURS.find((d) => Math.hypot(d.view[0] - pos.current[0], d.view[1] - pos.current[1]) < 0.6);
      const [fx, fz] = l
        ? viewDir(l)
        : dino
          ? [dino.view[0] - dino.home[0], dino.view[1] - dino.home[1]]
          : [0, zoneAt(tx, tz).id === "park" ? -1 : 1];
      heading.current = Math.atan2(-fx, -fz); // face the landmark or dinosaur
    }
    // Riding to a landmark
    const t = trip.current;
    if (t) {
      if (useSea.getState().sailing) useSea.setState({ sailing: false });
      if (useDrive.getState().driving) useDrive.setState({ driving: false });
      const u = t.dur ? (performance.now() - t.t0) / t.dur : 1;
      if (u >= 1) {
        endTrip();
        teleportRequest.current = t.dest;
      } else {
        const p = tripPoint(t, Math.max(0, u));
        pos.current = [p.x, p.z];
        heading.current = p.yaw;
        myPos.x = p.x;
        myPos.z = p.z;
        myPos.h = p.yaw;
        myPos.m = 0;
        if (group.current) group.current.visible = false;
        // chase camera behind and above the vehicle
        const tall = (camera as PerspectiveCamera).aspect < 1;
        const [back, up, aim, side] = CHASE[t.mode];
        const fx = Math.sin(p.yaw),
          fz = Math.cos(p.yaw);
        tmpV.set(p.x, p.y, p.z);
        if (boarded.current !== t && camTarget.current.distanceTo(tmpV) > 12) camTarget.current.copy(tmpV);
        boarded.current = t;
        // everything but the car outruns a loose camera
        camTarget.current.lerp(tmpV, Math.min(1, dt * (t.mode === "car" ? 5 : 14)));
        camOffset.current.lerp(tmpV.set(-fx * back - fz * side, up, -fz * back + fx * side), Math.min(1, dt * 2.5));
        // seen from the side, looking far ahead would push it out of a phone's view
        const ahead = t.mode === "train" ? (tall ? -2 : 8) : side ? 1 : 8;
        camLook.current.lerp(tmpV.set(fx * ahead, aim, fz * ahead), Math.min(1, dt * 3));
        camera.position.copy(camTarget.current).add(camOffset.current);
        camera.lookAt(camTarget.current.x + camLook.current.x, camTarget.current.y + camLook.current.y, camTarget.current.z + camLook.current.z);
        lookOut(camera);
        st.setNearby(null);
        return;
      }
    }
    if (group.current && !group.current.visible) group.current.visible = true;
    const tall = gl.domElement.clientHeight > gl.domElement.clientWidth;
    // Surfing: out on the wave, while your place on the beach is kept for afterwards.
    if (st.panel === "surf") {
      const s = surfer();
      surfing.current = true;
      moveTarget.current = null;
      speed.current = 0;
      group.current?.position.set(s.x, s.y, s.z);
      group.current?.rotation.set(s.pitch, Math.PI / 2 + s.spin, s.roll);
      // others see you waiting for waves off the beach, side by side
      const id = usePeers.getState().myId;
      myPos.x = SURF_ENTRY[0] - 16 + (id.charCodeAt(0) % 9) * 2.6;
      myPos.z = -90 - (id.charCodeAt(1) % 4) * 1.6;
      myPos.h = Math.PI / 2;
      myPos.m = 0;
      // from behind and to the side, so you see what comes next; more from behind on an upright phone
      // and lower while the tall card is up, so it does not cover you
      const { phase } = useSea.getState();
      // on a phone the look follows big jumps up, or the score bar would hide you
      const low = phase === "ride" ? (tall ? -Math.max(0, s.y - 2.4) * 1.5 : 0) : !tall ? 3 : phase === "ready" ? 5 : 2.4;
      if (tall) camera.position.set(s.x - 11.5, 5.6, SURF_SPOT[1] + 5.4);
      else camera.position.set(s.x - 6.6, 4.8, SURF_SPOT[1] + 11.5);
      surfLook.current += (low - surfLook.current) * Math.min(1, dt * 6);
      camera.lookAt(s.x + (tall ? 5.2 : 3.4), (tall ? -0.6 : 0.7) - surfLook.current, SURF_SPOT[1] + 1);
      st.setNearby(null);
      return;
    }
    // Coral reef snorkeling: swim freely over the reef while friends see you off the north-east beach.
    if (st.panel === "snorkel") {
      const p = snorkelPose();
      surfing.current = true;
      moveTarget.current = null;
      speed.current = p.speed;
      group.current?.position.set(p.x, p.y, p.z);
      group.current?.rotation.set(0, p.yaw, 0);
      const id = usePeers.getState().myId;
      myPos.x = SNORKEL_ENTRY[0] + 4 + (id.charCodeAt(0) % 6) * 2.2;
      myPos.z = SNORKEL_ENTRY[1] - 12 - (id.charCodeAt(1) % 4) * 1.6;
      myPos.h = p.yaw;
      myPos.m = p.speed;
      camTarget.current.lerp(tmpV.set(p.x, 0, p.z), Math.min(1, dt * 7));
      camera.position.set(camTarget.current.x, tall ? 13.5 : 11.5, camTarget.current.z + (tall ? 13.5 : 11.5));
      camera.lookAt(camTarget.current.x, tall ? -2.4 : -1.2, camTarget.current.z - 1.2);
      st.setNearby(null);
      return;
    }
    // Open-water buoy swim race: chase view looking north along the buoy lane.
    if (st.panel === "swim") {
      const p = swimPose();
      surfing.current = true;
      moveTarget.current = null;
      speed.current = p.speed;
      group.current?.position.set(p.x, p.y, p.z);
      group.current?.rotation.set(0, p.yaw, 0);
      const id = usePeers.getState().myId;
      myPos.x = SWIM_ENTRY[0] - 4 - (id.charCodeAt(0) % 6) * 2.2;
      myPos.z = SWIM_ENTRY[1] - 12 - (id.charCodeAt(1) % 4) * 1.6;
      myPos.h = Math.PI;
      myPos.m = p.speed;
      const cx = p.x * 0.72 + SWIM_SPOT[0] * 0.28;
      camera.position.set(cx, tall ? 8.2 : 6.8, p.z + (tall ? 12.2 : 10.4));
      camera.lookAt(p.x, tall ? -1.4 : -0.6, p.z - 8.5);
      st.setNearby(null);
      return;
    }
    // In the submarine: from behind, or out of its window. Friends see you afloat off the jetty.
    if (st.panel === "submarine") {
      const p = subPose();
      const start = !diving.current;
      surfing.current = diving.current = true;
      moveTarget.current = null;
      speed.current = 0;
      group.current?.position.set(p.x, p.y, p.z);
      group.current?.rotation.set(p.pitch, p.yaw, p.roll);
      const id = usePeers.getState().myId;
      Object.assign(myPos, { x: SUB_ENTRY[0] - 9 - (id.charCodeAt(0) % 4) * 5, z: SUB_ENTRY[1] - 9 - (id.charCodeAt(1) % 4) * 5, h: Math.PI, m: 0 });
      const fx = Math.sin(p.yaw);
      const fz = Math.cos(p.yaw);
      if (diveView.inside) {
        camera.position.set(p.x + fx * 1.2, p.y + 0.35, p.z + fz * 1.2);
        // on a phone the card covers the lower half, so look a little down to lift the view
        camera.lookAt(p.x + fx * 11, p.y - (tall ? 2.6 : 0.8) - p.pitch * 10, p.z + fz * 11);
        camOffset.current.set(-fx * 9, 3, -fz * 9);
      } else {
        const back = tall ? 12.5 : 10.4;
        if (start) camOffset.current.set(-fx * back, 3.2, -fz * back);
        // the boat to the side where no card lies: right, or left on a phone held sideways
        const swing = diveView.aside ? (tall ? 0.7 : gl.domElement.clientHeight < 500 ? 0.8 : -0.8) : 0;
        const [c, s] = [Math.cos(swing) * back, Math.sin(swing) * back];
        camOffset.current.lerp(tmpV.set(-fx * c - fz * s, (tall ? 3.6 : 3.1) + p.pitch * 4, -fz * c + fx * s), Math.min(1, dt * (diveView.aside ? 1.2 : 2.4)));
        const x = p.x + camOffset.current.x;
        const z = p.z + camOffset.current.z;
        camera.position.set(x, clearView(x, p.y + camOffset.current.y, z), z);
        const ahead = diveView.aside ? 3.6 : 5;
        camera.lookAt(p.x + fx * ahead, p.y - (tall ? 2.6 : 1.7), p.z + fz * ahead);
      }
      if (group.current) group.current.visible = !diveView.inside;
      st.setNearby(null);
      return;
    }
    diving.current = false;
    if (surfing.current) {
      surfing.current = false;
      camTarget.current.set(pos.current[0], 0, pos.current[1]);
      snapView.current = true;
    }
    // Sailing: up goes ahead and left and right turn, with the camera behind the boat.
    if (useSea.getState().sailing) {
      let turn = joystick.x;
      let go = -joystick.y;
      if (k.KeyW || k.ArrowUp) go = 1;
      if (k.KeyS || k.ArrowDown) go = -1;
      if (k.KeyA || k.ArrowLeft) turn = -1;
      if (k.KeyD || k.ArrowRight) turn = 1;
      // a thumb pushed almost sideways means turn, not reverse
      if (go < 0 && -go < Math.abs(turn)) go = 0;
      if (st.panel) turn = go = 0;
      stepBoat(boat, { turn, go, fast: !!(k.ShiftLeft || k.ShiftRight || joystick.run) }, dt);
      moveTarget.current = null;
      steerYaw.current = null;
      pos.current = [boat.x, boat.z];
      heading.current = boat.yaw;
      speed.current = 0;
      Object.assign(myPos, { x: boat.x, z: boat.z, h: boat.yaw, m: 0 });
      const r = rock(clock.elapsedTime);
      group.current?.position.set(boat.x, DECK_Y + r.y, boat.z);
      group.current?.rotation.set(r.pitch - boat.v * 0.002, boat.yaw, r.roll + turn * boat.v * 0.006);
      const fx = Math.sin(boat.yaw);
      const fz = Math.cos(boat.yaw);
      camTarget.current.lerp(tmpV.set(boat.x, 0, boat.z), Math.min(1, dt * 7));
      const back = (tall ? 14.5 : 12) + Math.abs(boat.v) * 0.09;
      camOffset.current.lerp(tmpV.set(-fx * back, tall ? 7.6 : 6.4, -fz * back), Math.min(1, dt * 2.6));
      camLook.current.lerp(tmpV.set(fx * 7, 1.6, fz * 7), Math.min(1, dt * 3));
      camera.position.copy(camTarget.current).add(camOffset.current);
      camera.lookAt(camTarget.current.x + camLook.current.x, camLook.current.y, camTarget.current.z + camLook.current.z);
      st.setNearby(landing(boat.x, boat.z) ? "ashore" : null);
      return;
    }
    // Driving: up is the accelerator, down the brake and then reverse, left and right steer.
    if (useDrive.getState().driving) {
      let turn = joystick.x;
      let go = -joystick.y;
      if (k.KeyW || k.ArrowUp) go = 1;
      if (k.KeyS || k.ArrowDown) go = -1;
      if (k.KeyA || k.ArrowLeft) turn = -1;
      if (k.KeyD || k.ArrowRight) turn = 1;
      // a thumb pushed almost sideways means a slow turn, not the brake
      if (joystick.x && Math.abs(go) < Math.abs(turn)) go = Math.max(go, 0.4);
      if (st.panel) turn = go = 0;
      drive({ turn, go, fast: !!(k.ShiftLeft || k.ShiftRight || joystick.run) }, dt);
      moveTarget.current = null;
      steerYaw.current = null;
      pos.current = [myCar.x, myCar.z];
      heading.current = myCar.yaw;
      speed.current = 0;
      Object.assign(myPos, { x: myCar.x, z: myCar.z, h: myCar.yaw, m: 0 });
      const { v, steer } = myCar;
      // it leans out of a bend and trembles a little on the road
      group.current?.position.set(myCar.x, 0.02 + Math.sin(clock.elapsedTime * 31) * 0.004 * Math.min(1, Math.abs(v) / 4), myCar.z);
      group.current?.rotation.set(0, myCar.yaw, steer * v * 0.0035);
      const fx = Math.sin(myCar.yaw);
      const fz = Math.cos(myCar.yaw);
      camTarget.current.lerp(tmpV.set(myCar.x, 0, myCar.z), Math.min(1, dt * 9));
      const back = (tall ? 9.6 : 7.8) + Math.abs(v) * 0.12;
      camOffset.current.lerp(tmpV.set(-fx * back, tall ? 4.6 : 3.5, -fz * back), Math.min(1, dt * 3.4));
      camLook.current.lerp(tmpV.set(fx * 5, 1.2, fz * 5), Math.min(1, dt * 4));
      camera.position.copy(camTarget.current).add(camOffset.current);
      camera.lookAt(camTarget.current.x + camLook.current.x, camLook.current.y, camTarget.current.z + camLook.current.z);
      lookOut(camera);
      st.setNearby(Math.abs(v) < 0.6 ? "drive-stop" : null);
      return;
    }
    // Fishing: stand at a free place on the deck, facing the water; step back to the ring afterwards.
    // The stage works the same way: a free place on it, facing the plaza.
    const fishing = st.panel === "fishing";
    const onStage = st.panel === "band";
    if (fishing || onStage) {
      const seats = fishing ? FISHING_SEATS : BAND_SEATS;
      seat.current ??= seats.find(([x, z]) => [...peerPositions.values()].every((p) => Math.hypot(p.x - x, p.z - z) > 1.2)) ?? seats[0];
      pos.current = [...seat.current];
      heading.current = 0;
      club.current = onStage ? strike("me") : 0;
    } else if (seat.current) {
      pos.current = [...(BAND_SEATS.includes(seat.current) ? BAND_ENTRY : FISHING_ENTRY)];
      seat.current = null;
    }
    // Golf: walk to the ball and stand beside it.
    const golfOn = isGolf(st.panel);
    if (golfOn) {
      if (!golfing.current) {
        const n = st.panel!.startsWith("golf:") ? Number(st.panel!.slice(5)) - 1 : nextHole();
        useLeisure.getState().startHole(n);
        moveTarget.current = null;
      }
      const s = stance();
      const gx = s.pos[0] - pos.current[0];
      const gz = s.pos[1] - pos.current[1];
      const d = Math.hypot(gx, gz);
      const phase = useLeisure.getState().phase;
      let face = s.heading;
      let pace = 0;
      if (phase === "aim" || phase === "charge") pos.current = s.pos;
      else if (phase === "walk" && d > 0.01) {
        const step = Math.min(d, Math.max(13, d * 2) * dt);
        pos.current = [pos.current[0] + (gx / d) * step, pos.current[1] + (gz / d) * step];
        if (d > 1) {
          face = Math.atan2(gx, gz);
          pace = 1;
        }
      } else if (phase === "roll" || phase === "done") face = heading.current;
      const turn = face - heading.current;
      heading.current += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14);
      speed.current = pace;
      club.current = clubAngle();
    }
    golfing.current = golfOn;
    // Closing the window you walked into brings you out in front of the door.
    if (enteredBy.current && !st.panel) {
      const d = enteredBy.current;
      enteredBy.current = null;
      if (touches(d, ...pos.current)) {
        pos.current = outside(d);
        heading.current = Math.atan2(d.out[0], d.out[1]);
        justOut.current = true;
      }
    }
    let dx = 0,
      dz = 0;
    // Opening a window ends the walk, so closing it does not send you off again.
    if (st.panel) moveTarget.current = null;
    else {
      // Keys and the touch stick are screen-relative: "up" walks away from the camera.
      let ix = 0,
        iz = 0;
      if (k.KeyW || k.ArrowUp) iz -= 1;
      if (k.KeyS || k.ArrowDown) iz += 1;
      if (k.KeyA || k.ArrowLeft) ix -= 1;
      if (k.KeyD || k.ArrowRight) ix += 1;
      if (ix === 0 && iz === 0) {
        ix = joystick.x;
        iz = joystick.y;
      }
      if (ix !== 0 || iz !== 0) {
        // Lock the camera's facing while steering, so the camera swinging round
        // (for example near a landmark) does not change which way "up" means.
        if (!steerYaw.current) {
          camera.getWorldDirection(tmpV);
          const n = Math.hypot(tmpV.x, tmpV.z) || 1;
          steerYaw.current = [tmpV.x / n, tmpV.z / n];
        }
        const [fx, fz] = steerYaw.current;
        // forward = (fx, fz), right = (-fz, fx)
        dx = fx * -iz + -fz * ix;
        dz = fz * -iz + fx * ix;
        const m = Math.hypot(ix, iz);
        if (m < 1) {
          // analog stick: keep partial tilt as slower walking
          const l = Math.hypot(dx, dz) || 1;
          dx = (dx / l) * m;
          dz = (dz / l) * m;
        }
      } else steerYaw.current = null;
      if (dx === 0 && dz === 0 && moveTarget.current) {
        const tx = moveTarget.current[0] - pos.current[0];
        const tz = moveTarget.current[1] - pos.current[1];
        const d = Math.hypot(tx, tz);
        if (d < 0.3) moveTarget.current = null;
        else {
          dx = tx / d;
          dz = tz / d;
          farTap = joystick.touch && d > RUN_DISTANCE;
        }
      }
    }
    const len = Math.hypot(dx, dz);
    if (len <= 0.05) justOut.current = false;
    const running = k.ShiftLeft || k.ShiftRight || joystick.run || farTap;
    const v = (running ? RUN : WALK) * Math.min(1, Math.max(len, moveTarget.current ? 1 : 0.35));
    if (len > 0.05) {
      if (useStudy.getState().mode !== "idle") useStudy.getState().stop();
      dx /= len;
      dz /= len;
      const [nx, nz] = resolveCollision(...pushOut(pos.current[0] + dx * v * dt, pos.current[1] + dz * v * dt));
      pos.current = [nx, nz];
      const target = Math.atan2(dx, dz);
      let diff = target - heading.current;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      heading.current += diff * Math.min(1, dt * 12);
      speed.current += ((running ? 1 : 0.7) - speed.current) * Math.min(1, dt * 10);
      if (!air.current) walk(nx, nz, speed.current, dt);
    } else if (!golfOn) {
      speed.current += (0 - speed.current) * Math.min(1, dt * 10);
      if (faceRequest.current && !fishing && !onStage) {
        const diff = Math.atan2(faceRequest.current[0] - pos.current[0], faceRequest.current[1] - pos.current[1]) - heading.current;
        heading.current += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 8);
      }
    }

    // Trampolines throw you up for as long as you stay on.
    let y = 0;
    if (onTrampoline(pos.current[0], pos.current[1])) {
      air.current ??= { t: 0, n: -1 };
      air.current.t += dt;
      const b = bounce(air.current.t);
      y = b.y;
      if (b.n !== air.current.n) {
        air.current.n = b.n;
        tap(150 + Math.min(b.n, 5) * 30, 0.25);
      }
    } else air.current = null;

    myPos.x = pos.current[0];
    myPos.z = pos.current[1];
    myPos.h = heading.current;
    myPos.m = speed.current;

    if (group.current) {
      group.current.position.set(pos.current[0], y, pos.current[1]);
      group.current.rotation.set(0, heading.current, 0);
    }

    // Follow camera
    const inPark = zoneAt(pos.current[0], pos.current[1]).id === "park";
    const p = new Vector3(pos.current[0], 0, pos.current[1]);
    if (golfOn) {
      const [bx, bz] = ballAt();
      p.set(bx, 0, bz);
    }
    camTarget.current.lerp(p, Math.min(1, dt * 6));
    const lm = st.nearby?.startsWith("landmark:") ? LANDMARKS.find((l) => `landmark:${l.id}` === st.nearby) : undefined;
    const an = !lm && st.nearby?.startsWith("animal:") ? ANIMALS.find((a) => `animal:${a.id}` === st.nearby) : undefined;
    if (fishing) {
      farOffset.set(1.6, 5.4, -7.2);
      lookAt.set(0, 0.2, 3.4);
    } else if (onStage) {
      // from the front, high enough on the screen to clear the keys below
      const side = (BAND_POS[0] - pos.current[0]) * (tall ? 0.35 : 0.75);
      farOffset.set(side, tall ? 3.6 : 3.4, tall ? 11.5 : 10.5);
      // on a phone on its side the keys take half the screen
      lookAt.set(side, tall ? -0.7 : gl.domElement.clientHeight < 480 ? -1.9 : 0.2, 0);
    } else if (golfOn) {
      // behind the ball, looking where you aim, with the ball above the golf strip and the flag below the top bar
      const fx = Math.sin(golf.yaw);
      const fz = Math.cos(golf.yaw);
      const back = tall ? 10 : 9;
      farOffset.set(-fx * back, tall ? 4.6 : 5, -fz * back);
      // the score card is taller than the strip you play with
      const card = useLeisure.getState().phase === "done" ? 1.5 : 0;
      lookAt.set(fx * 3, (tall ? -0.5 : -0.1) - card, fz * 3);
    } else if (lm) {
      const [fx, fz] = viewDir(lm);
      // Pull back just enough for this monument's height.
      const h = modelTop(SHAPES[lm.id]);
      const back = Math.min(CAM_FAR_BACK, Math.max(17, 9 + h * 1.05));
      const up = Math.min(CAM_FAR_UP, back * 0.55);
      farOffset.set(fx * back, up, fz * back);
      lookAt.set(-fx * 6, Math.max(3, h * 0.42), -fz * 6);
    } else if (an) {
      const [vx, vz] = penViewPoint(an);
      const [cx, cz] = penCamera(an);
      // a narrow screen needs a step back to fit the pen
      const back = tall ? 1.25 : 1;
      farOffset.set((cx - vx) * back, 5.6 * back, (cz - vz) * back);
      // on a phone on its side the enter button covers the middle, so the pen moves up
      lookAt.set((an.pen[0] - vx) * 0.75, gl.domElement.clientHeight < 480 ? -0.9 : 1.3, (an.pen[1] - vz) * 0.75);
    } else if (st.nearby === "festival") {
      // close enough to be past the roof of the building to the south
      farOffset.set(-1.2, 6.6, 11);
      lookAt.set(-1.2, 1.9, -3);
    } else if (st.nearby === "lotus" || st.nearby === "ai:play" || st.nearby === "code:turtle" || st.nearby === "econ:port") {
      // the pond, playground or harbour is between you and the camera, so step back and look down at it
      farOffset.set(0, tall ? 15 : 12, tall ? 26 : 22);
      lookAt.set(0, 0, tall ? 6 : 6.5);
    } else {
      // the play island lies south of its bridge, so on the way there the camera swings round to look south
      const want = inPark ? Math.PI : 0;
      parkTurn.current += snapView.current ? want - parkTurn.current : Math.max(-dt * 2.2, Math.min(dt * 2.2, want - parkTurn.current));
      const s = Math.sin(parkTurn.current);
      const c = Math.cos(parkTurn.current);
      const cam = wallBehind(pos.current[0], pos.current[1], s, c, CAM_OFFSET.z) ? CAM_OVER : CAM_OFFSET;
      farOffset.set(s * cam.z, cam.y, c * cam.z);
      if (cam === CAM_OFFSET) walkerAt.value = Math.hypot(cam.y - 1, cam.z);
      // tip the view up a little while there are fireworks to watch
      lookAt.set(-3 * s, useFireworks.getState().show && !reducedMotion() ? 5 : 2.1, -3 * c);
    }
    if (snapView.current) {
      snapView.current = false;
      camOffset.current.copy(farOffset);
      camLook.current.copy(lookAt);
    }
    camOffset.current.lerp(farOffset, Math.min(1, dt * 3));
    camLook.current.lerp(lookAt, Math.min(1, dt * 3));
    camera.position.copy(camTarget.current).add(camOffset.current);
    camera.lookAt(camTarget.current.x + camLook.current.x, camLook.current.y, camTarget.current.z + camLook.current.z);

    // Which place are we standing next to? It only offers a button (or E). Doors further down also open by walking into them.
    let near: PanelId = null;
    for (const b of BUILDINGS) {
      const [x, z] = doorPoint(b);
      const d = Math.hypot(x - pos.current[0], z - pos.current[1]);
      if (d < INTERACT_DISTANCE) near = b.id;
    }
    if (!near) {
      for (const l of LANDMARKS) {
        const [vx, vz] = viewPoint(l);
        const d = Math.hypot(vx - pos.current[0], vz - pos.current[1]);
        if (d < 3.5) near = `landmark:${l.id}`;
      }
    }
    if (!near) {
      for (const h of HUBS) {
        const d = Math.hypot(h.spot[0] - pos.current[0], h.spot[1] - pos.current[1]);
        if (d < 3) near = h.kind;
      }
    }
    if (!near && PENS.length) {
      for (const a of ANIMALS) {
        if (!PENS.some((p) => p.id === a.id)) continue;
        const [vx, vz] = penViewPoint(a);
        const d = Math.hypot(vx - pos.current[0], vz - pos.current[1]);
        if (d < 2.2) near = `animal:${a.id}`;
      }
    }
    if (!near && PENS.some((p) => p.id === "pond") && !useGardenWalk.getState().on && Math.hypot(POND_ENTRY[0] - pos.current[0], POND_ENTRY[1] - pos.current[1]) < 2) near = "lotus";
    if (!near) for (const { id, pos: [x, z] } of SPOTS) if (Math.hypot(x - pos.current[0], z - pos.current[1]) < 1.8) near = id;
    if (!near && PENS.some((p) => p.id === "shelf") && Math.hypot(SHARE_ENTRY[0] - pos.current[0], SHARE_ENTRY[1] - pos.current[1]) < 1.8) near = "guide";
    if (!near && PENS.some((p) => p.id === "mart") && Math.hypot(LIFE_ENTRY[0] - pos.current[0], LIFE_ENTRY[1] - pos.current[1]) < 2) near = "math:life";
    const dNotice = Math.hypot(NOTICE_BOARD[0] - pos.current[0], NOTICE_BOARD[1] + 1.0 - pos.current[1]);
    if (!near && dNotice < 2.4) near = "plaza";

    const dGuestbook = Math.hypot(GUESTBOOK_POS[0] - pos.current[0], GUESTBOOK_POS[1] + 1.0 - pos.current[1]);
    if (!near && dGuestbook < 2.4) near = "guestbook";

    const dStudy = Math.hypot(STUDY_ZONE_POS[0] + 3.6 - pos.current[0], STUDY_ZONE_POS[1] - pos.current[1]);
    if (!near && dStudy < 2.2) near = "study";

    const dFire = Math.hypot(CAMPFIRE_POS[0] - 2.6 - pos.current[0], CAMPFIRE_POS[1] - pos.current[1]);
    if (!near && dFire < 2.2) near = "campfire";

    const dFishing = Math.hypot(FISHING_ENTRY[0] - pos.current[0], FISHING_ENTRY[1] - pos.current[1]);
    if (!near && dFishing < 2.6) near = "fishing";

    const dRetro = Math.hypot(RETRO_ENTRY[0] - pos.current[0], RETRO_ENTRY[1] - pos.current[1]);
    if (!near && dRetro < 2.6) near = "retro";

    const dBooks = Math.hypot(BOOK_ENTRY[0] - pos.current[0], BOOK_ENTRY[1] - pos.current[1]);
    if (!near && dBooks < 2.6) near = "books";

    const dHouse = Math.hypot(MY_HOUSE_ENTRY[0] - pos.current[0], MY_HOUSE_ENTRY[1] - pos.current[1]);
    if (!near && dHouse < 2.4) near = "myroom";
    const dPizza = Math.hypot(PIZZA_ENTRY[0] - pos.current[0], PIZZA_ENTRY[1] - pos.current[1]);
    if (!near && dPizza < 2.6) near = "pizza";
    const dLab = Math.hypot(LAB_ENTRY[0] - pos.current[0], LAB_ENTRY[1] - pos.current[1]);
    if (!near && dLab < 2.6) near = "lab";
    if (!near && Math.hypot(FESTIVAL_ENTRY[0] - pos.current[0], FESTIVAL_ENTRY[1] - pos.current[1]) < 2.4) near = "festival";

    if (!near && besideMyCar(...pos.current)) near = "drive";

    const moored = useSea.getState().moored;
    if (!near && Math.hypot(BOARD[0] - pos.current[0], BOARD[1] - pos.current[1]) < 2.4) near = "boat";
    if (!near && moored && Math.hypot(moored.spot[0] - pos.current[0], moored.spot[1] - pos.current[1]) < 2.6) near = "boat";
    if (!near && Math.hypot(SUB_ENTRY[0] - pos.current[0], SUB_ENTRY[1] - pos.current[1]) < 1.9) near = "submarine";
    if (!near && Math.hypot(SURF_ENTRY[0] - pos.current[0], SURF_ENTRY[1] - pos.current[1]) < 2.4) near = "surf";
    if (!near && Math.hypot(SNORKEL_ENTRY[0] - pos.current[0], SNORKEL_ENTRY[1] - pos.current[1]) < 2.4) near = "snorkel";
    if (!near && Math.hypot(SWIM_ENTRY[0] - pos.current[0], SWIM_ENTRY[1] - pos.current[1]) < 2.4) near = "swim";
    if (!near && Math.hypot(CLEANUP_ENTRY[0] - pos.current[0], CLEANUP_ENTRY[1] - pos.current[1]) < 2.4) near = "cleanup";
    if (!near && Math.hypot(BAND_ENTRY[0] - pos.current[0], BAND_ENTRY[1] - pos.current[1]) < 2.4) near = "band";

    if (!near && inPark) {
      const dGolf = Math.hypot(GOLF_ENTRY[0] - pos.current[0], GOLF_ENTRY[1] - pos.current[1]);
      if (dGolf < 2.6) near = "golf";
      TEE_RINGS.forEach(([x, z], i) => {
        const d = Math.hypot(x - pos.current[0], z - pos.current[1]);
        if (d < 2) near = `golf:${i + 1}`;
      });
    }

    if (!near && zoneAt(pos.current[0], pos.current[1]).id === "dino") {
      if (Math.hypot(FOSSIL_ENTRY[0] - pos.current[0], FOSSIL_ENTRY[1] - pos.current[1]) < 2.4) near = "fossil";
      else if (Math.hypot(DINOBOOK_ENTRY[0] - pos.current[0], DINOBOOK_ENTRY[1] - pos.current[1]) < 2.4) near = "dinobook";
      else if (Math.hypot(NEST_ENTRY[0] - pos.current[0], NEST_ENTRY[1] - pos.current[1]) < 2.4) near = "eggs";
      else {
        const dino = DINOSAURS.find((d) => Math.hypot(d.view[0] - pos.current[0], d.view[1] - pos.current[1]) < 2.6);
        if (dino) near = `dino:${dino.id}`;
        else {
          const done = tracksToday(useDino.getState());
          const i = tracksOf(today()).findIndex((t, n) => !done.includes(n) && Math.hypot(t.at[0] - pos.current[0], t.at[1] - pos.current[1]) < 2.4);
          if (i >= 0) near = `track:${i}`;
        }
      }
    }

    if (!near) {
      const v = VILLAGERS.find(({ spot: [x, z] }) => Math.hypot(x - pos.current[0], z - pos.current[1]) < 1.9);
      if (v && isAshore(v.id, useStory.getState())) near = `villager:${v.id}`;
    }

    const monster = nearestMonster();
    if (!near && monster && monster.d < 3) near = "monster";

    st.setNearby(near);

    // Walking into the door of a building takes you in.
    if (len > 0.05 && !st.panel && !justOut.current && !usePhoto.getState().aim) {
      const d = doorAhead(...pos.current, dx, dz);
      if (d) {
        enteredBy.current = d;
        st.setPanel(d.id);
      }
    }
  });

  const isFishing = useStore((s) => s.panel === "fishing");
  const golfPanel = useStore((s) => isGolf(s.panel));
  const golfPose = useLeisure((s) => (s.phase === "aim" || s.phase === "charge" || s.phase === "roll" ? "golf" : s.phase === "done" && s.result?.holed ? "cheer" : null));
  const sailing = useSea((s) => s.sailing);
  const onBoard = useStore((s) => s.panel === "surf");
  const onSnorkel = useStore((s) => s.panel === "snorkel");
  const onSwim = useStore((s) => s.panel === "swim");
  const inSub = useStore((s) => s.panel === "submarine");
  const inSea = sailing || onBoard || onSnorkel || onSwim || inSub;
  const driving = useDrive((s) => s.driving);
  const inside = useDrive((s) => s.driving && s.inside);
  const onStage = useStore((s) => s.panel === "band");
  const owned = useStore((s) => s.owned);
  const held = heldInstrument({ inst: useBand((s) => s.inst) }, owned);
  const standing = useSea((s) => s.phase === "ride");
  const activeEmote = onBoard
    ? standing
      ? "surf"
      : "sit"
    : onSnorkel || onSwim
      ? "swim"
      : sailing || inSub
        ? emote ?? "sit"
        : isFishing
          ? "fish"
          : onStage
            ? "band"
            : golfPanel
              ? golfPose
              : emote ?? (studyMode !== "idle" ? "sit" : null);

  return (
    <>
    <TripVehicle color={color} hat={hat} look={look} />
    {look.pet && !inSea && !driving && <Pet kind={look.pet} follow={group} />}
    <group ref={group} rotation-order="YXZ">
      {sailing && <SailBoat tone={color} />}
      {onBoard && <Board tone={color} />}
      {inSub && <Submarine tone={color} turning={() => sub.v} />}
      {driving && <DrivenCar color={color} hat={hat} look={look} paint={look.ride || undefined} />}
      <group position={[0, inSub ? -0.36 : 0, sailing ? -1.05 : inSub ? -0.05 : 0]} scale={inSub ? 0.92 : 1} visible={!driving}>
      <Avatar color={color} hat={hat} look={look} emote={activeEmote} speedRef={speed} swingRef={club} idle="player" />
      {onSnorkel && <SnorkelGear />}
      {onStage && <Held kind={held} />}
      </group>
      <Html position={[0, 3.1, 0]} center distanceFactor={14} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div className={`flex flex-col items-center gap-1 ${inside ? "hidden" : ""}`}>
          {myBubble && <ChatBubble text={myBubble.text} />}
          {myStatus && (
            <div className="whitespace-nowrap rounded-full bg-amber-400/95 px-2.5 py-0.5 text-xs font-extrabold text-amber-950 shadow">
              {myStatus}
            </div>
          )}
          {!inSub && (
            <div className="whitespace-nowrap rounded-full bg-slate-900/70 px-3 py-1 text-sm font-semibold text-white">
              {name || "학생"}
            </div>
          )}
        </div>
      </Html>
    </group>
    </>
  );
}

export function ChatBubble({ text }: { text: string }) {
  return (
    <div className="relative w-max max-w-[220px] rounded-2xl bg-white px-3 py-1.5 text-center text-sm font-medium break-keep text-slate-800 shadow-md">
      {text}
      <div className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
    </div>
  );
}
