/*
 * The stage card: the scene description, the live scene and the camera that frames it.
 *
 * Two clocks, on purpose. The requested step (the controller) owns the step text, tracker, Back/Next, hash, scene
 * description and the code highlight. The scene's timeline owns what describes a state: facts, summary, code line
 * text and captions; paint() runs on every runner event (in one animation frame, flush), so a counter changes when its
 * Pod enters or leaves. Camera first: before a step plays the camera frames what stays and what comes and holds still
 * a moment, after it settles it tightens if something left; a jump frames its target in one move; a resize (or a late
 * web font) refits at once. [data-busy] covers the camera's moves too, and is cleared only once the step's last state
 * has been drawn (whenFlushed): in a hidden tab, where the browser runs no frames, it stays until the tab is shown again.
 */
import { createScene, type SceneHandle } from "../../../engine/scene";
import { setStickerFonts, stickerFonts } from "../../../engine/text";
import { CAMERA_SETTLE_MS, READ_FIRST_MS, createCamera, keepFrame, type Rect } from "../../../engine/camera";
import { fellBack, untilEnd, type Card, type LessonCtx, type StepChange } from "../context";
import type { CaptionsCard } from "../cards/captions";
import type { CodeCard } from "../cards/code";
import type { FactsCard } from "../cards/facts";
import { createLabels, type Camera, type Labels } from "./framing";
import { edgeFade } from "./fade";

export interface StageCard extends Card {
  /** Swaps the build-time scene for the live one on step `n` (after the web fonts); throws to fall back. */
  start(n: number): void;
}

export function stageCard(ctx: LessonCtx, { facts, code, captions }: { facts: FactsCard; code: CodeCard; captions: CaptionsCard }): StageCard {
  const { root, def, signal } = ctx;
  const svg = root.querySelector<SVGSVGElement>("svg[data-scene]")!;
  const sceneAlt = root.querySelector<HTMLElement>("#scene-alt")!;
  const items = [...root.querySelectorAll<HTMLElement>("[data-steps] > li[data-step-id]")];
  const sceneLabels = JSON.parse(root.querySelector("[data-scene-labels]")?.textContent ?? "{}") as Record<string, string>;

  let scene: SceneHandle<unknown> | null = null;
  let labels: Labels | null = null;
  let camera: Camera | null = null;
  /** The last state the runner painted or settled on (its onPhase events): what the scene shows while it is at rest. */
  let shown: unknown = null;
  /** A request is still moving or settling the camera: its scene has not started yet. */
  let waiting = false;
  /** The scene play in flight (a token object), or null when the scene is at rest on `shown`. */
  let playing: object | null = null;
  let syncPause: (() => void) | null = null;
  let token = 0;

  /** The scene clock's DOM: facts, code line text, and (once the live scene is the page's) captions. */
  function paint(state: unknown): void {
    facts.paint(state);
    code.paint(state);
    if (scene) captions.paint(state);
  }

  /** The frame for what `states` show and, for a play, what it moves (framing.ts frame). */
  const frame = (states: unknown[], motion: Rect | null = null): Rect | null => labels?.frame({ states, motion }) ?? null;

  /** Moves the camera to `to` (framing.ts moveCamera); false when it stays (no camera or frame yet, or under 1.5%). */
  const moveCamera = (to: Rect | null): Promise<boolean> => (camera && labels && to ? labels.moveCamera(camera, to) : Promise.resolve(false));

  /**
   * Before the scene exists the facts and code follow the request directly; after, the runner's events do.
   * Text first: a played step waits READ_FIRST_MS.
   * Then camera first: it frames what stays and what comes (wide), holds still for CAMERA_SETTLE_MS, plays,
   * then frames the target alone, which moves only if something left. A jump frames the target in one move, then
   * renders it. Under reduced motion the camera cuts and nothing waits.
   * A request that arrives while the previous one has not reached the scene yet (so that step never played) plays
   * from what the scene shows, when the scene is at rest on a step next to the target; if it rests on the target,
   * only the camera moves. Otherwise (a play still running, or the scene several steps away, as after quick Nexts)
   * the scene snaps to the previous request's step and plays from there, so every plan is one adjacent step pair.
   */
  function show(n: number, opts: { from?: number; animate: boolean }): void {
    const to = def.steps[n - 1]!.state;
    if (!scene) {
      paint(to);
      return;
    }
    const sc = scene;
    const mine = ++token;
    root.dataset.busy = "";
    const stepFrom = opts.animate && opts.from ? def.steps[opts.from - 1]!.state : undefined;
    const at = def.steps.findIndex((st) => st.state === shown);
    const rests = waiting && playing === null && at >= 0 && Math.abs(at - (n - 1)) <= 1;
    // A scene that can go between any two states always plays from what it shows, also in the middle of a play.
    const from = stepFrom !== undefined && (rests || (def.scene.free && shown !== null)) ? shown : stepFrom;
    waiting = true;
    // A move still heading for an earlier request's frame stops where it is; this request decides from there.
    camera?.cancel();
    /** Waits with the picture still; false when a newer request came meanwhile. */
    const still = async (ms: number) => (await new Promise((r) => setTimeout(r, ms)), mine === token);
    const run = async () => {
      if (from === undefined) {
        if (playing !== null) {
          // A play still running stops now, not when the camera move ends: the tracker and text already show the
          // target. The scene settles on what it shows (the runner's last painted state), so nothing jumps back.
          playing = null;
          syncPause?.();
          void sc.show(shown, { animate: false });
        }
        await moveCamera(frame([to]));
        if (mine !== token) return;
        waiting = false;
        await sc.show(to, { animate: false });
        return;
      }
      if (from === to) {
        // The scene rests on the target already: nothing to play (the render below is a no-op), only the frame to fix.
        waiting = false;
        await sc.show(to, { animate: false });
        await moveCamera(frame([to]));
        return;
      }
      // Text first: the new title shows before anything in the picture moves.
      if (!ctx.reduceMotion() && !(await still(READ_FIRST_MS))) return;
      // What the play moves (a move's path and arc, a hop, a shake) is framed with both states; not under reduced
      // motion, where nothing travels.
      const moved = await moveCamera(frame([from, to], ctx.reduceMotion() ? null : (labels?.motionOf(from, to) ?? null)));
      if (mine !== token) return;
      if (moved && !ctx.reduceMotion() && !(await still(CAMERA_SETTLE_MS))) return;
      waiting = false;
      const play = (playing = {});
      syncPause?.();
      try {
        await sc.show(to, { from, animate: true });
      } finally {
        if (playing === play) {
          playing = null; // ended, failed or interrupted by a jump; a newer play replaced it otherwise
          syncPause?.();
        }
      }
      if (mine !== token) return;
      // Settled: frame what the step shows (a step that only added things is framed already). Hysteresis: when the
      // objects barely moved and the new frame is not much narrower, the camera stays (keepFrame).
      const target = frame([to]);
      const after = labels?.contentOf(to);
      const before = labels?.contentOf(from);
      if (camera && target && after && before && keepFrame(camera.current(), target, before.objects, after.objects)) return;
      await moveCamera(target);
    };
    const idle = () => mine === token && delete root.dataset.busy;
    run().catch(reportError).finally(() => whenFlushed(idle));
  }

  /**
   * A phase event's DOM work, in one animation frame: the caption list's size is read first (the layout the last frame
   * left), then the facts, code lines and captions are painted, facts pop and stickers whose text or place changed slide. Events
   * that arrive before the frame fold into the latest state.
   */
  let pending: { state: unknown } | null = null;
  let flushFrame = 0;
  let afterFlush: (() => void)[] = [];
  function flush(): void {
    flushFrame = 0;
    const p = pending;
    pending = null;
    // A throw here is reported, as the runner's own guard did when this work ran inside its event, and never keeps
    // [data-busy] set.
    if (p && !fellBack(root)) {
      try {
        const size = captions.size();
        paint(p.state);
        captions.hold(size);
        labels?.slideChanged();
      } catch (err) {
        reportError(err);
      }
    }
    const queued = afterFlush;
    afterFlush = [];
    // After the paint's own mutation records are delivered, as when the paint ran inside the runner's event: a
    // MutationObserver sees the step's last state written while [data-busy] still holds.
    if (queued.length) queueMicrotask(() => queued.forEach((fn) => fn()));
  }
  /** Runs `fn` once the pending phase flush (if any) has drawn: [data-busy] lasts until the step's last state shows. */
  function whenFlushed(fn: () => void): void {
    if (flushFrame) afterFlush.push(fn);
    else fn();
  }

  function start(n: number): void {
    // Stickers are sized by canvas text widths, in the fonts scene.css gives them (read once, off the build-time copy).
    const fonts = stickerFonts(svg);
    setStickerFonts(fonts);
    const handle = createScene(svg, def.scene, { labels: sceneLabels });
    // Every scene query is scoped to the live actors (the build-time copy sits in its own [data-static] group).
    const actors = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
    const lb = createLabels(ctx, svg, actors, { captions, fonts, current: () => camera?.current() ?? null });
    labels = lb;
    const startState = def.steps[n - 1]!.state;
    captions.attach(startState);
    const fade = edgeFade(svg, actors);
    const full = lb.full();
    if (full) fade(full, lb.scaleAt(full)); // until the camera's first frame
    const cam = createCamera(svg, {
      reducedMotion: ctx.reduceMotion,
      // A camera frame: no layout reads.
      onChange: (r) => {
        fade(r, lb.scaleAt(r));
        lb.markersAt(r);
      },
    });
    camera = cam;

    // From here to the end runs in one task: no step request can come in between, so the start-up framing and the
    // scene the page steps from are the same step. (`handle.show` without `from` settles synchronously.)
    handle.onPhase((_phase, state) => {
      shown = state; // the state clock moves now; the DOM follows in the next frame
      pending = { state };
      // A state can resize a sticker (4.4's Service lists one line per address): the flush keeps it inside the frame.
      flushFrame ||= requestAnimationFrame(flush);
    });
    void handle.show(startState, { animate: false });
    // Twice: the first pass decides between stickers and the caption list, which can change the stage's size (from
    // 900px the list sits under the stage); the second frames the stage as it then is, before anything is painted.
    for (let pass = 0; pass < 2; pass++) {
      lb.measureStage();
      lb.setCamera(cam, lb.frame({ states: [startState] }));
    }
    // The build-time copy goes only now that the live scene is complete: if anything above threw, the fallback
    // drops the live actors and keeps this copy (the last step's scene).
    scene = handle;
    paint(startState); // the captions follow the live scene only once it is the page's (paint skips them before)
    captions.hold();
    svg.querySelector("[data-static]")?.remove();
    // A resize refits at once (no animation), to whatever the camera is framing now (framing.ts refit).
    const resized = () => {
      lb.refit();
      // The same frame on a stage of another size: the camera did not move, but the floor's lines need a new width.
      const r = cam.current();
      fade(r, lb.scaleAt(r));
    };
    untilEnd(signal, new ResizeObserver(resized)).observe(svg);
    let stageIntersecting = true;
    syncPause = () => handle.loop.setPaused(document.hidden || (!stageIntersecting && playing === null));
    document.addEventListener("visibilitychange", syncPause, { signal });
    const stageEl = root.querySelector("[data-stage]");
    if (stageEl && typeof IntersectionObserver !== "undefined") {
      untilEnd(signal, new IntersectionObserver((es) => ((stageIntersecting = es.at(-1)?.isIntersecting ?? stageIntersecting), syncPause!()))).observe(stageEl);
    }
    syncPause();
  }

  return {
    update(n: number, change: StepChange): void {
      sceneAlt.textContent = items[n - 1]!.dataset.sceneAlt ?? "";
      if (change.first) paint(def.steps[n - 1]!.state);
      else show(n, { from: change.from, animate: change.animate });
    },
    start,
    destroy() {
      token++;
      camera?.cancel();
      cancelAnimationFrame(flushFrame);
      flushFrame = 0;
      scene?.destroy();
    },
  };
}
