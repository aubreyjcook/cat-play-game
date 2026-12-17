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

    const scene = game.scene.getScene('MainScene') as MainScene
    scene.bridge = bridgeRef.current
    bridgeRef.current.ensureAudio = () => scene.audio.ensure()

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
