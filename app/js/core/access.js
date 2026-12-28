// The ways of pressing: scanning, dwell, and a filter for repeated presses.
// Timers are passed in so every rule can be tested without waiting.

const realTimers = { set: (fn, ms) => setTimeout(fn, ms), clear: (t) => clearTimeout(t) };

/** Ignores presses that come too soon after an accepted one (tremor, spasm, bouncing switch). */
export function pressFilter(getMs) {
  let last = -Infinity;
  return (now) => {
    if (now - last < getMs()) return false;
    last = now;
    return true;
  };
}

/** Highlights choices one at a time. Knows positions only; the screen does the drawing. */
export class Scanner {
  /** @param {{onMove:(i:number)=>void, onRest:()=>void, timers?:object}} o */
  constructor({ onMove, onRest, timers = realTimers }) {
    Object.assign(this, { onMove, onRest, timers, index: 0, count: 0, rounds: 0, resting: true, timer: null });
  }

  /**
   * @param {{count:number, index?:number, auto:boolean, paceMs:number, maxRounds?:number}} o
   *   auto: move by itself (one switch). Otherwise wait for next() (two switches).
   */
  start({ count, index = 0, auto, paceMs, maxRounds = 3 }) {
    this.stop();
    Object.assign(this, { count, auto, paceMs, maxRounds, rounds: 0, resting: false });
    if (count) this.#go(Math.min(index, count - 1));
  }

  stop() {
    this.timers.clear(this.timer);
    this.timer = null;
    this.resting = true;
  }

  #go(i) {
    this.index = i;
    this.onMove(i);
    if (!this.auto) return;
    this.timers.clear(this.timer);
    // The first choice stays longer: the screen has just changed and needs reading.
    this.timer = this.timers.set(() => this.#tick(), i === 0 ? this.paceMs * 1.5 : this.paceMs);
  }

  #tick() {
    const next = (this.index + 1) % this.count;
    if (next === 0 && ++this.rounds >= this.maxRounds) {
      this.stop();
      this.onRest();
      return;
    }
    this.#go(next);
  }

  /** Move on by hand (two switches). */
  next(delta = 1) {
    if (!this.count) return;
    if (this.resting) return this.wake();
    this.#go((this.index + delta + this.count) % this.count);
  }

  wake() {
    this.rounds = 0;
    this.resting = false;
    if (this.count) this.#go(0);
  }

  /** The switch was pressed. Returns the chosen position, or null if the press only woke the scan. */
  press() {
    if (this.resting) {
      this.wake();
      return null;
    }
    return this.count ? this.index : null;
  }
}

/**
 * Press by staying on a target. After a press nothing at that place can be pressed again until the pointer
 * leaves it, so looking at a new screen, or resting on a light button, never presses twice.
 */
export class Dwell {
  constructor({ onStart, onCancel, onFire, timers = realTimers }) {
    Object.assign(this, { onStart, onCancel, onFire, timers, key: null, blocked: null, timer: null });
  }

  /** @param {{x:number,y:number}} point @param {{key:string, rect:{left,top,right,bottom}}|null} target */
  move(point, target, ms) {
    if (this.blocked) {
      const r = this.blocked;
      if (point.x >= r.left && point.x <= r.right && point.y >= r.top && point.y <= r.bottom) return;
      this.blocked = null;
    }
    if ((target?.key ?? null) === this.key) return;
    this.cancel();
    if (!target) return;
    this.key = target.key;
    this.onStart(target.key, ms);
    this.timer = this.timers.set(() => {
      this.key = null;
      this.blocked = target.rect;
      this.onFire(target.key);
    }, ms);
  }

  /** Something was pressed another way (a click from the gaze software), so do not press it again. */
  block(rect) {
    this.cancel();
    this.blocked = rect;
  }

  cancel() {
    this.timers.clear(this.timer);
    if (this.key !== null) this.onCancel(this.key);
    this.key = null;
  }
}
