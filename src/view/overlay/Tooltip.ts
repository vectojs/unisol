import { Card, Text } from '@vectojs/ui';

const PAD_X = 10;
const PAD_Y = 6;
const FONT = '600 13px Inter, sans-serif';
const CHAR_W = 7.2;
const LINE_H = 16;
/** Parked far off-screen while hidden so it never triggers overlap findings. */
const OFFSCREEN = -10000;

/**
 * A small hover label pinned near the cursor's node, matching the reference
 * 3d-force-graph's `nodeLabel`. Non-interactive and hidden until a node is
 * hovered; positioned in overlay pixel coordinates by {@link show}. Kept a
 * couple of pixels off the anchor so it never sits directly under the pointer.
 */
export class Tooltip extends Card {
  private readonly labelText: Text;

  constructor() {
    super({
      width: 0,
      height: LINE_H + PAD_Y * 2,
      bg: 'rgba(6, 11, 22, 0.92)',
      border: '#2b3a55',
      borderWidth: 1,
      radius: 8,
    });
    this.opacity = 0;
    this.setPosition(OFFSCREEN, OFFSCREEN);
    this.labelText = new Text('', { font: FONT, color: '#e8eef8' });
    this.labelText.setPosition(PAD_X, PAD_Y);
    this.add(this.labelText);
  }

  /** Show `text` with the tooltip's bottom-left near overlay pixel `(x, y)`. */
  show(text: string, x: number, y: number): void {
    this.labelText.text = text;
    this.width = Math.ceil(text.length * CHAR_W) + PAD_X * 2;
    this.setPosition(Math.round(x + 14), Math.round(y - this.height - 8));
    this.opacity = 1;
  }

  hide(): void {
    this.opacity = 0;
    this.setPosition(OFFSCREEN, OFFSCREEN);
  }
}
