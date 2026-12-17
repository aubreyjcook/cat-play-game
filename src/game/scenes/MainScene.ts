import Phaser from 'phaser'
import { BACKGROUND_COLOR, CRITTER_COUNT } from '../config'
import { Critter } from '../objects/Critter'

const RIPPLE_COLOR = 0xffffff

export class MainScene extends Phaser.Scene {
  private critters: Critter[] = []
  private score = 0
  private scoreText?: Phaser.GameObjects.Text

  constructor() {
    super('MainScene')
  }

  create() {
    this.cameras.main.setBackgroundColor(BACKGROUND_COLOR)

    this.scoreText = this.add.text(18, 16, 'Paws: 0', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '26px',
      color: '#ffffff',
    })
    this.scoreText.setDepth(1000)

    for (let i = 0; i < CRITTER_COUNT; i++) {
      this.spawnCritter()
    }

    this.input.on('pointerdown', this.handlePointerDown, this)
  }

  update(time: number, delta: number) {
    for (const critter of this.critters) {
      critter.tick(time, delta)
    }
  }

  private spawnCritter() {
    const { width, height } = this.scale
    const margin = 60
    const maxX = Math.max(margin + 1, width - margin)
    const maxY = Math.max(margin + 1, height - margin)

    const critter = new Critter(
      this,
      Phaser.Math.Between(margin, maxX),
      Phaser.Math.Between(margin, maxY),
    )

    this.children.add(critter)
    this.critters.push(critter)
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer) {
    const x = pointer.worldX
    const y = pointer.worldY

    this.spawnTapRipple(x, y)

    let hit: Critter | null = null
    let bestDistance = Infinity

    for (const critter of this.critters) {
      if (!critter.alive) continue
      const distance = Phaser.Math.Distance.Between(x, y, critter.x, critter.y)
      if (distance <= critter.radius * 1.5 && distance < bestDistance) {
        bestDistance = distance
        hit = critter
      }
    }

    if (hit) {
      this.catchCritter(hit)
    }
  }

  private catchCritter(critter: Critter) {
    this.score += 1
    this.scoreText?.setText(`Paws: ${this.score}`)

    critter.caught(() => {
      const index = this.critters.indexOf(critter)
      if (index !== -1) {
        this.critters.splice(index, 1)
      }
      critter.destroy()
      this.time.delayedCall(250, this.spawnCritter, [], this)
    })
  }

  private spawnTapRipple(x: number, y: number) {
    const ripple = this.add.circle(x, y, 14, RIPPLE_COLOR, 0.5)

    this.tweens.add({
      targets: ripple,
      scaleX: 4.5,
      scaleY: 4.5,
      alpha: 0,
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => ripple.destroy(),
    })
  }
}
