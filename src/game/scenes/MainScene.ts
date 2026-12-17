
import Phaser from "phaser";
import { Critter } from "../objects/Critter";

export class MainScene extends Phaser.Scene {
  private critters: Critter[] = [];

  constructor() {
    super("MainScene");
  }

  create() {
    const { width, height } = this.scale;

    // Create a simple background.
    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xb5d9a5
    );

    // Spawn some critters.
    for (let i = 0; i < 5; i++) {
      const x = Phaser.Math.Between(60, width - 60);
      const y = Phaser.Math.Between(60, height - 60);

      const critter = new Critter(this, x, y);

      this.critters.push(critter);
    }
  }
}
