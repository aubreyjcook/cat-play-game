import { useEffect, useRef, type MutableRefObject } from 'react'
import Phaser from 'phaser'
import { MainScene } from '../game/scenes/MainScene'
import type { GameBridge } from '../game/types'

interface Props {
  bridgeRef: MutableRefObject<GameBridge>
}

export default function GameCanvas({ bridgeRef }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const parent = containerRef.current
    if (!parent) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      backgroundColor: 0x0b1a3a,
      disableContextMenu: true,
      banner: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: 800,
        height: 600,
      },
      input: {
        activePointers: 10,
      },
      scene: [MainScene],
    })

    // Phaser instantiates scenes asynchronously during boot, so share the
    // bridge through the global registry (available right away) and have the
    // scene pick it up in its create() method.
    game.registry.set('bridge', bridgeRef.current)

    return () => {
      game.destroy(true)
    }
  }, [bridgeRef])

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
