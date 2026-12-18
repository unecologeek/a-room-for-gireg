import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  clampToRoomCm,
  computeSmartWallRotationDeg,
  getEffectiveDimensionsCm,
  getOrientedCornersCm,
  ROOM_SPEC,
} from '../data/roomCatalog';
import {
  createFurnitureMesh,
  createSharedMaterialContext,
  FurnitureMeshHandle,
  SharedMaterialContext,
} from '../three/furnitureModels';
import { buildRoomShell, RoomShellHandle } from '../three/roomBuilder';
import {
  CameraPreset,
  CollisionReport,
  FurnitureId,
  FurnitureItemState,
} from '../types/room';

const cm = (v: number) => v / 100;
const mToCm = (v: number) => v * 100;

// Pre-allocated math helpers outside render loop (zero GC)
const _mouse = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _rayHit = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetCtrlPos = new THREE.Vector3();

export interface RoomViewportHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  captureScreenshot: () => string | null;
}

interface RoomViewportProps {
  items: FurnitureItemState[];
  selectedId: FurnitureId | null;
  collisionReport: CollisionReport;
  showGrid: boolean;
  wallCutaway: boolean;
  snapCm: number;
  doorOpenRatio: number;
  windowOpenRatio: number;
  imacVideoPlaying: boolean;
  onSelect: (id: FurnitureId | null) => void;
  onMoveItem: (id: FurnitureId, xCm: number, zCm: number, rotationDeg?: number) => void;
  onToggleDoor: () => void;
  onToggleWindow: () => void;
  onToggleImacVideo: () => void;
  onTogglePianoMusic: () => void;
}

function getCameraPresetVectors(preset: CameraPreset): {
  pos: THREE.Vector3;
  target: THREE.Vector3;
} {
  switch (preset) {
    case 'top':
      return {
        pos: new THREE.Vector3(0, 5.4, 0.01),
        target: new THREE.Vector3(0, 0, 0),
      };
    case 'window':
      return {
        pos: new THREE.Vector3(-2.7, 2.0, 2.2),
        target: new THREE.Vector3(0.4, 0.45, -0.1),
      };
    case 'door':
      return {
        pos: new THREE.Vector3(2.7, 2.1, 2.4),
        target: new THREE.Vector3(-0.35, 0.45, -0.2),
      };
    case 'iso':
    default:
      return {
        pos: new THREE.Vector3(-2.4, 3.3, 3.55),
        target: new THREE.Vector3(0, 0.35, 0.05),
      };
  }
}

export const RoomViewport = forwardRef<RoomViewportHandle, RoomViewportProps>(
  function RoomViewport(
    {
      items,
      selectedId,
      collisionReport,
      showGrid,
      wallCutaway,
      snapCm,
      doorOpenRatio,
      windowOpenRatio,
      imacVideoPlaying,
      onSelect,
      onMoveItem,
      onToggleDoor,
      onToggleWindow,
      onToggleImacVideo,
      onTogglePianoMusic,
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement>(null);
    const [contextLost, setContextLost] = useState(false);

    // Latest reactive props stored in refs so WebGL effect mounts once cleanly
    const propsRef = useRef({
      items,
      selectedId,
      collisionReport,
      showGrid,
      wallCutaway,
      snapCm,
      doorOpenRatio,
      windowOpenRatio,
      imacVideoPlaying,
      onSelect,
      onMoveItem,
      onToggleDoor,
      onToggleWindow,
      onToggleImacVideo,
      onTogglePianoMusic,
    });
    propsRef.current = {
      items,
      selectedId,
      collisionReport,
      showGrid,
      wallCutaway,
      snapCm,
      doorOpenRatio,
      windowOpenRatio,
      imacVideoPlaying,
      onSelect,
      onMoveItem,
      onToggleDoor,
      onToggleWindow,
      onToggleImacVideo,
      onTogglePianoMusic,
    };

    const sceneApiRef = useRef<{
      syncScene: () => void;
      triggerPreset: (preset: CameraPreset) => void;
      capture: () => string | null;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      setCameraPreset: (preset: CameraPreset) => {
        sceneApiRef.current?.triggerPreset(preset);
      },
      captureScreenshot: () => {
        return sceneApiRef.current?.capture() ?? null;
      },
    }));

    // Initialize Three.js scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = (() => {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
        requestRender();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const scene = new THREE.Scene();
      const bgHex = 0xeceef2;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 16, 36);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();

      const camera = new THREE.PerspectiveCamera(
        42,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        60,
      );
      const initialPreset = getCameraPresetVectors('iso');
      camera.position.copy(initialPreset.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(initialPreset.target);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.minDistance = 1.8;
      controls.maxDistance = 10.5;
      controls.minPolarAngle = 0.05;
      controls.maxPolarAngle = Math.PI / 2 - 0.04;
      controls.update();

      // 3-point warm/cool studio & daylight rig (<= 3 shadow casters)
      const hemiLight = new THREE.HemisphereLight(0xeef4ff, 0xd4c8b8, 0.72);
      hemiLight.position.set(0, 6, 0);
      scene.add(hemiLight);

      // Key warm sunlight coming from East window side
      const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.55);
      keyLight.position.set(4.5, 5.8, 1.8);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const shadowBound = 3.2;
      keyLight.shadow.camera.left = -shadowBound;
      keyLight.shadow.camera.right = shadowBound;
      keyLight.shadow.camera.top = shadowBound;
      keyLight.shadow.camera.bottom = -shadowBound;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      // Soft cool fill from West/North
      const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.48);
      fillLight.position.set(-4.0, 3.5, -2.5);
      scene.add(fillLight);

      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      const roomShell: RoomShellHandle = buildRoomShell(maxAnisotropy, isSoftwareGl);
      scene.add(roomShell.group);

      const sharedMats: SharedMaterialContext = createSharedMaterialContext(maxAnisotropy);
      const furnitureHandles = new Map<FurnitureId, FurnitureMeshHandle>();
      const furnitureSignatures = new Map<FurnitureId, string>();

      // Selected item distance-to-wall ruler lines
      const rulerPositions = new Float32Array(8 * 3); // 4 segments = 8 vertices
      const rulerGeo = new THREE.BufferGeometry();
      rulerGeo.setAttribute('position', new THREE.BufferAttribute(rulerPositions, 3));
      const rulerMat = new THREE.LineDashedMaterial({
        color: 0x2563eb,
        dashSize: 0.05,
        gapSize: 0.03,
        transparent: true,
        opacity: 0.78,
      });
      const rulerLines = new THREE.LineSegments(rulerGeo, rulerMat);
      rulerLines.visible = false;
      scene.add(rulerLines);

      // Render-on-demand scheduler with Software WebGL afterDraw pacing
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let disposed = false;
      let activeTransition = false;
      let lastTime = performance.now();
      let videoStartMs: number | null = null;
      let lastVideoDrawMs = 0;
      let currentDoorRatio = propsRef.current.doorOpenRatio;
      let currentWindowRatio = propsRef.current.windowOpenRatio;
      roomShell.setOpenings(currentDoorRatio, currentWindowRatio);
      keyLight.intensity = 1.55 + currentWindowRatio * 0.55;

      function afterDraw(cb: () => void) {
        if (disposed) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      function requestRender() {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame((now) => {
          if (disposed) return;
          renderDirty = false;
          const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;

          if (activeTransition) {
            const lambda = 9;
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrlPos.x, lambda, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrlPos.y, lambda, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrlPos.z, lambda, dt);

            const distCam = camera.position.distanceTo(_targetCamPos);
            const distTgt = controls.target.distanceTo(_targetCtrlPos);
            if (distCam < 0.015 && distTgt < 0.015) {
              camera.position.copy(_targetCamPos);
              controls.target.copy(_targetCtrlPos);
              activeTransition = false;
            } else {
              renderDirty = true;
            }
          }

          const controlsChanged = controls.update();
          if (controlsChanged && controls.enableDamping) {
            renderDirty = true;
          }

          // Smoothly damp door and window opening animations
          const targetDoor = propsRef.current.doorOpenRatio;
          const targetWin = propsRef.current.windowOpenRatio;
          if (
            Math.abs(currentDoorRatio - targetDoor) > 0.002 ||
            Math.abs(currentWindowRatio - targetWin) > 0.002
          ) {
            currentDoorRatio = THREE.MathUtils.damp(currentDoorRatio, targetDoor, 8, dt);
            currentWindowRatio = THREE.MathUtils.damp(currentWindowRatio, targetWin, 8, dt);
            if (Math.abs(currentDoorRatio - targetDoor) <= 0.002) currentDoorRatio = targetDoor;
            if (Math.abs(currentWindowRatio - targetWin) <= 0.002) currentWindowRatio = targetWin;
            roomShell.setOpenings(currentDoorRatio, currentWindowRatio);
            keyLight.intensity = 1.55 + currentWindowRatio * 0.55;
            renderDirty = true;
          }

          // Animate Naruto-Santa Gireg loop on the 27" iMac screen when active
          const currItems = propsRef.current.items;
          const imacObj = currItems.find((i) => i.id === 'imac');
          const deskObj = currItems.find((i) => i.id === 'desk');
          const isVideoPlaying =
            propsRef.current.imacVideoPlaying && Boolean(imacObj?.visible && deskObj?.visible);
          if (isVideoPlaying) {
            if (videoStartMs === null) {
              videoStartMs = now;
              lastVideoDrawMs = 0;
            }
            if (isSoftwareGl || now - lastVideoDrawMs >= 28) {
              sharedMats.updateImacVideo((now - videoStartMs) / 1000);
              lastVideoDrawMs = now;
            }
            renderDirty = true;
          } else {
            videoStartMs = null;
          }

          roomShell.updateWallCutaway(camera.position, propsRef.current.wallCutaway);
          renderer.render(scene, camera);

          const done = () => {
            renderBusy = false;
            if (renderDirty && !disposed) {
              requestRender();
            }
          };
          if (isSoftwareGl) {
            afterDraw(done);
          } else {
            done();
          }
        });
      }

      controls.addEventListener('start', () => {
        activeTransition = false;
      });
      controls.addEventListener('change', () => {
        requestRender();
      });

      // Sync furniture meshes & states from propsRef
      let hoveredId: FurnitureId | null = null;
      const syncScene = () => {
        const {
          items: currItems,
          selectedId: currSelected,
          collisionReport: report,
          showGrid: currGrid,
          imacVideoPlaying: currImacVideo,
        } = propsRef.current;

        roomShell.setGridVisible(currGrid);

        const deskItem = currItems.find((i) => i.id === 'desk');
        const imacItem = currItems.find((i) => i.id === 'imac');
        sharedMats.setImacVideoActive(
          currImacVideo && Boolean(imacItem?.visible && deskItem?.visible),
        );

        for (const item of currItems) {
          const effDims = getEffectiveDimensionsCm(item);
          const signature = `${effDims.widthCm}x${effDims.depthCm}x${item.heightCm}x${item.colorTag}x${Boolean(item.unfolded)}`;
          let handle = furnitureHandles.get(item.id);

          if (!handle || furnitureSignatures.get(item.id) !== signature) {
            if (handle) {
              scene.remove(handle.root);
              handle.dispose();
            }
            handle = createFurnitureMesh(
              item.id,
              effDims.widthCm,
              effDims.depthCm,
              item.heightCm,
              item.colorTag,
              Boolean(item.unfolded),
              sharedMats,
            );
            scene.add(handle.root);
            furnitureHandles.set(item.id, handle);
            furnitureSignatures.set(item.id, signature);
          }

          handle.root.visible = item.visible;

          if (item.dockedTo === 'desk' && deskItem) {
            // Sit iMac flush on top of desk (74 cm), pushed neatly toward back edge (-11 cm local Z)
            const rad = (deskItem.rotationDeg * Math.PI) / 180;
            const localOffsetZ = -0.11;
            const wx = cm(deskItem.xCm) + localOffsetZ * Math.sin(rad);
            const wz = cm(deskItem.zCm) + localOffsetZ * Math.cos(rad);
            handle.root.position.set(wx, cm(deskItem.heightCm), wz);
            handle.root.rotation.y = rad;
            handle.root.visible = item.visible && deskItem.visible;
          } else {
            handle.root.position.set(cm(item.xCm), 0, cm(item.zCm));
            handle.root.rotation.y = (item.rotationDeg * Math.PI) / 180;
          }

          // Highlight state priority: error (overlap/outOfBounds) > warning (doorBlocked) > selected > hovered > none
          const isError = report.overlappingIds.has(item.id) || report.outOfBoundsIds.has(item.id);
          const isWarn = report.doorBlockedIds.has(item.id);
          if (isError) {
            handle.setHighlightState('error');
          } else if (isWarn) {
            handle.setHighlightState('warning');
          } else if (currSelected === item.id) {
            handle.setHighlightState('selected');
          } else if (hoveredId === item.id) {
            handle.setHighlightState('hovered');
          } else {
            handle.setHighlightState('none');
          }
        }

        // Update 4-way floor ruler lines for selected standalone item
        const selectedItem = currItems.find(
          (i) => i.id === currSelected && i.visible && i.dockedTo !== 'desk',
        );
        if (selectedItem) {
          const corners = getOrientedCornersCm(selectedItem);
          let minX = Infinity;
          let maxX = -Infinity;
          let minZ = Infinity;
          let maxZ = -Infinity;
          for (const [cx, cz] of corners) {
            minX = Math.min(minX, cx);
            maxX = Math.max(maxX, cx);
            minZ = Math.min(minZ, cz);
            maxZ = Math.max(maxZ, cz);
          }
          const cx = cm((minX + maxX) / 2);
          const cz = cm((minZ + maxZ) / 2);
          const halfW = cm(ROOM_SPEC.widthCm / 2);
          const halfD = cm(ROOM_SPEC.depthCm / 2);
          const y = 0.009;

          const arr = rulerGeo.attributes.position.array as Float32Array;
          // North
          arr[0] = cx; arr[1] = y; arr[2] = cm(minZ);
          arr[3] = cx; arr[4] = y; arr[5] = -halfD;
          // South
          arr[6] = cx; arr[7] = y; arr[8] = cm(maxZ);
          arr[9] = cx; arr[10] = y; arr[11] = halfD;
          // West
          arr[12] = cm(minX); arr[13] = y; arr[14] = cz;
          arr[15] = -halfW; arr[16] = y; arr[17] = cz;
          // East
          arr[18] = cm(maxX); arr[19] = y; arr[20] = cz;
          arr[21] = halfW; arr[22] = y; arr[23] = cz;

          rulerGeo.attributes.position.needsUpdate = true;
          rulerLines.computeLineDistances();
          rulerLines.visible = true;
        } else {
          rulerLines.visible = false;
        }

        requestRender();
      };

      // Raycasting & Floor Dragging
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);

      let draggingId: FurnitureId | null = null;
      let pointerDownHitId: FurnitureId | null = null;
      let dragOffsetXCm = 0;
      let dragOffsetZCm = 0;
      let pointerDownX = 0;
      let pointerDownY = 0;
      let lastHoverCheck = 0;

      const updateMouseFromEvent = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };

      type PickResult =
        | { kind: 'furniture'; id: FurnitureId }
        | { kind: 'opening'; opening: 'door' | 'window' }
        | null;

      const pickSceneTarget = (e: PointerEvent): PickResult => {
        updateMouseFromEvent(e);
        raycaster.setFromCamera(_mouse, camera);
        const proxies: THREE.Object3D[] = [
          roomShell.doorHitMesh,
          roomShell.windowHitMesh,
        ];
        furnitureHandles.forEach((h) => {
          if (h.root.visible) proxies.push(h.hitProxy);
        });
        const hits = raycaster.intersectObjects(proxies, false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          if (ud.furnitureId) {
            return { kind: 'furniture', id: ud.furnitureId as FurnitureId };
          }
          if (ud.openingType) {
            return { kind: 'opening', opening: ud.openingType as 'door' | 'window' };
          }
        }
        return null;
      };

      const getFloorPointCm = (e: PointerEvent): { xCm: number; zCm: number } | null => {
        updateMouseFromEvent(e);
        raycaster.setFromCamera(_mouse, camera);
        const hit = raycaster.ray.intersectPlane(_groundPlane, _rayHit);
        if (!hit) return null;
        return { xCm: mToCm(hit.x), zCm: mToCm(hit.z) };
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
        pointerDownHitId = null;
        const picked = pickSceneTarget(e);

        if (picked?.kind === 'furniture') {
          const hitId = picked.id;
          pointerDownHitId = hitId;
          propsRef.current.onSelect(hitId);
          // If clicking iMac, dragging still moves the desk underneath it!
          const moveTargetId: FurnitureId = hitId === 'imac' ? 'desk' : hitId;
          const targetItem = propsRef.current.items.find((i) => i.id === moveTargetId);
          const floorPt = getFloorPointCm(e);
          if (targetItem && floorPt) {
            draggingId = moveTargetId;
            dragOffsetXCm = targetItem.xCm - floorPt.xCm;
            dragOffsetZCm = targetItem.zCm - floorPt.zCm;
            controls.enabled = false;
            renderer.domElement.style.cursor = hitId === 'imac' ? 'pointer' : 'grabbing';
            renderer.domElement.setPointerCapture(e.pointerId);
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (draggingId) {
          renderer.domElement.style.cursor = 'grabbing';
          const floorPt = getFloorPointCm(e);
          const targetItem = propsRef.current.items.find((i) => i.id === draggingId);
          if (!floorPt || !targetItem) return;

          let nextX = floorPt.xCm + dragOffsetXCm;
          let nextZ = floorPt.zCm + dragOffsetZCm;

          const snap = propsRef.current.snapCm;
          if (snap > 1) {
            nextX = Math.round(nextX / snap) * snap;
            nextZ = Math.round(nextZ / snap) * snap;
          }

          // Intelligent auto-orientation for closets & piano so front faces room interior
          const nextRot = targetItem.autoOrient
            ? computeSmartWallRotationDeg(targetItem, nextX, nextZ)
            : targetItem.rotationDeg;

          const orientedItem = { ...targetItem, rotationDeg: nextRot };

          // Clamp inside room walls using the updated orientation
          const clamped = clampToRoomCm(orientedItem, nextX, nextZ);

          // Gentle magnetic wall snap when within 4 cm of a wall
          const wallClamped = clampToRoomCm(
            orientedItem,
            nextX > 0 ? 9999 : -9999,
            nextZ > 0 ? 9999 : -9999,
          );
          let finalX = clamped.xCm;
          let finalZ = clamped.zCm;
          if (Math.abs(clamped.xCm - wallClamped.xCm) < 4) finalX = wallClamped.xCm;
          if (Math.abs(clamped.zCm - wallClamped.zCm) < 4) finalZ = wallClamped.zCm;

          propsRef.current.onMoveItem(
            draggingId,
            Math.round(finalX * 2) / 2,
            Math.round(finalZ * 2) / 2,
            nextRot,
          );
          return;
        }

        // Throttled hover highlight check (20 fps max)
        const now = performance.now();
        if (now - lastHoverCheck < 50) return;
        lastHoverCheck = now;

        const picked = pickSceneTarget(e);
        const hitId = picked?.kind === 'furniture' ? picked.id : null;
        if (picked?.kind === 'opening' || hitId === 'imac' || hitId === 'piano') {
          renderer.domElement.style.cursor = 'pointer';
        } else {
          renderer.domElement.style.cursor = hitId ? 'grab' : 'default';
        }
        if (hitId !== hoveredId) {
          hoveredId = hitId;
          syncScene();
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        const distMoved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
        const clickedImac = distMoved < 5 && pointerDownHitId === 'imac';
        const clickedPiano = distMoved < 5 && pointerDownHitId === 'piano';
        pointerDownHitId = null;

        if (draggingId) {
          draggingId = null;
          controls.enabled = true;
          renderer.domElement.style.cursor =
            hoveredId === 'imac' || hoveredId === 'piano'
              ? 'pointer'
              : hoveredId
                ? 'grab'
                : 'default';
          if (renderer.domElement.hasPointerCapture(e.pointerId)) {
            renderer.domElement.releasePointerCapture(e.pointerId);
          }
          if (clickedImac) {
            propsRef.current.onToggleImacVideo();
          } else if (clickedPiano) {
            propsRef.current.onTogglePianoMusic();
          }
          return;
        }

        if (distMoved < 5) {
          const picked = pickSceneTarget(e);
          if (picked?.kind === 'opening') {
            if (picked.opening === 'door') propsRef.current.onToggleDoor();
            else propsRef.current.onToggleWindow();
          } else if (picked?.kind === 'furniture' && picked.id === 'imac') {
            propsRef.current.onToggleImacVideo();
          } else if (picked?.kind === 'furniture' && picked.id === 'piano') {
            propsRef.current.onTogglePianoMusic();
          } else if (!picked) {
            propsRef.current.onSelect(null);
          }
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      // Resize Observer for crisp responsiveness
      const resizeObserver = new ResizeObserver(() => {
        if (!container || disposed) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      });
      resizeObserver.observe(container);

      // Expose imperative helpers
      sceneApiRef.current = {
        syncScene,
        triggerPreset: (preset: CameraPreset) => {
          const { pos, target } = getCameraPresetVectors(preset);
          _targetCamPos.copy(pos);
          _targetCtrlPos.copy(target);
          activeTransition = true;
          requestRender();
        },
        capture: () => {
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL('image/png');
        },
      };

      // Initial sync & shader pre-warm
      syncScene();
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      requestRender();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

        controls.dispose();
        roomShell.dispose();
        sharedMats.dispose();
        furnitureHandles.forEach((h) => h.dispose());
        rulerGeo.dispose();
        rulerMat.dispose();
        envTexture.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Synchronize React state changes to the persistent Three.js scene
    useEffect(() => {
      sceneApiRef.current?.syncScene();
    }, [
      items,
      selectedId,
      collisionReport,
      showGrid,
      wallCutaway,
      doorOpenRatio,
      windowOpenRatio,
      imacVideoPlaying,
    ]);

    return (
      <div className="relative w-full h-full">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#ECEEF2] p-6 text-center z-30">
            <p className="font-display text-lg font-semibold text-slate-900">
              Rendu 3D momentanément suspendu
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Le contexte graphique WebGL est en cours de réinitialisation.
            </p>
          </div>
        )}
      </div>
    );
  },
);
