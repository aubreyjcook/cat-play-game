import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { MainScene } from '../game/scenes/MainScene'
import { BACKGROUND_COLOR, GAME_HEIGHT, GAME_WIDTH, MAX_POINTERS } from '../game/config'

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const parent = containerRef.current
    if (!parent) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      backgroundColor: BACKGROUND_COLOR,
      disableContextMenu: true,
      banner: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
      },
      input: {
        activePointers: MAX_POINTERS,
      },
      scene: [MainScene],
    })

    return () => {
      game.destroy(true)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        touchAction: 'none',
      }}
    />
  )
}
