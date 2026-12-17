import Phaser from 'phaser'
import type { CritterKind, CritterPalette } from '../types'

const KINDS: CritterKind[] = ['bug', 'mouse', 'fish', 'beetle', 'butterfly']

const PALETTES: Record<CritterKind, CritterPalette> = {
  bug: { body: 0xe74c3c },
  mouse: { body: 0x8e44ad },
  fish: { body: 0xf39c12 },
  beetle: { body: 0x2980b9 },
  butterfly: { body: 0x16a085 },
}

const EYE_COLOR = 0x1f2937

/**
 * A little creature a cat is meant to paw at. It wanders around the screen,
 * bounces off the edges, and plays a squash-and-pop animation when caught.
 */
export class Critter extends Phaser.GameObjects.Container {
  /** Hit radius in world pixels. */
  readonly radius: number
  /** Which kind of critter this is. */
  readonly kind: CritterKind
  /** False once the critter has been caught (its pop animation is running). */
  alive = true

  private readonly speed: number
  private vx: number
  private vy: number
  private readonly wobbleSeed: number

  constructor(scene: Phaser.Scene, x: number, y: number, kind?: CritterKind) {
    super(scene, x, y)

    this.kind = kind ?? KINDS[Phaser.Math.Between(0, KINDS.length - 1)]
    const palette = PALETTES[this.kind]

    this.radius = Phaser.Math.Between(22, 34)
    this.speed = Phaser.Math.Between(60, 130)
    this.wobbleSeed = Phaser.Math.FloatBetween(0, Math.PI * 2)

    const r = this.radius

    // Body.
    const body = scene.add.circle(0, 0, r, palette.body)
    body.setStrokeStyle(3, 0xffffff, 0.4)
    this.add(body)

    // Soft gloss highlight.
    this.add(scene.add.circle(-r * 0.35, -r * 0.42, r * 0.32, 0xffffff, 0.3))

    // Eyes.
    const eyeY = -r * 0.24
    const eyeGap = r * 0.36
    const eyeRadius = r * 0.24
    const pupilRadius = r * 0.11

    this.add(scene.add.circle(-eyeGap, eyeY, eyeRadius, 0xffffff))
    this.add(scene.add.circle(eyeGap, eyeY, eyeRadius, 0xffffff))
    this.add(scene.add.circle(-eyeGap + pupilRadius * 0.5, eyeY, pupilRadius, EYE_COLOR))
    this.add(scene.add.circle(eyeGap + pupilRadius * 0.5, eyeY, pupilRadius, EYE_COLOR))

    // Start moving in a random direction.
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
    this.vx = Math.cos(angle) * this.speed
    this.vy = Math.sin(angle) * this.speed
  }

  /** Move and bounce off the screen edges. Called by the scene each frame. */
  tick(time: number, delta: number) {
    if (!this.alive) return

    const dt = delta / 1000
    this.x += this.vx * dt
    this.y += this.vy * dt

    const { width, height } = this.scene.scale
    const m = this.radius

    if (this.x < m) {
      this.x = m
      this.vx = Math.abs(this.vx)
    } else if (this.x > width - m) {
      this.x = width - m
      this.vx = -Math.abs(this.vx)
    }

    if (this.y < m) {
      this.y = m
      this.vy = Math.abs(this.vy)
    } else if (this.y > height - m) {
      this.y = height - m
      this.vy = -Math.abs(this.vy)
    }

    // Tilt slightly toward travel and add a gentle wobble.
    this.rotation =
      Math.atan2(this.vy, this.vx) * 0.12 + Math.sin(time / 260 + this.wobbleSeed) * 0.18
  }

  /** Play the squash-and-pop animation; calls `onComplete` when finished. */
  caught(onComplete?: () => void) {
    if (!this.alive) return
    this.alive = false

    this.scene.tweens.add({
      targets: this,
      scaleX: 1.35,
      scaleY: 0.7,
      duration: 90,
      ease: 'Quad.easeOut',
      yoyo: true,
      onComplete: () => {
        this.scene.tweens.add({
          targets: this,
          alpha: 0,
          scaleX: 1.7,
          scaleY: 1.7,
          duration: 170,
          ease: 'Quad.easeIn',
          onComplete: () => onComplete?.(),
        })
      },
    })
  }
}
