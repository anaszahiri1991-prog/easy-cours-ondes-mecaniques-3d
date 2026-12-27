import * as THREE from 'three';

export interface TextLabelOptions {
  text: string;
  subText?: string;
  textColor?: string;
  subColor?: string;
  fontSize?: number;
  scale?: [number, number, number];
  arrowSymbol?: string;
}

/**
 * Creates a crisp, pure-text 3D billboard Sprite without any box, rectangle, or border enclosure.
 * Renders pure typography directly floating in 3D space with high legibility.
 */
export function createPureTextSprite(options: TextLabelOptions): THREE.Sprite {
  const {
    text,
    subText,
    textColor = '#0f172a',
    subColor = '#475569',
    fontSize = 38,
    scale = [3.2, 0.9, 1],
    arrowSymbol,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const fullTitle = arrowSymbol ? `${text} ${arrowSymbol}` : text;

    // Subtle outline for maximum legibility against any 3D background
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.font = `800 ${fontSize * 1.5}px 'Plus Jakarta Sans', system-ui, sans-serif`;

    if (subText) {
      // Title outline & fill
      ctx.strokeText(fullTitle, canvas.width / 2, canvas.height / 2 - 28);
      ctx.fillStyle = textColor;
      ctx.fillText(fullTitle, canvas.width / 2, canvas.height / 2 - 28);

      // Subtitle outline & fill
      ctx.font = `600 ${fontSize * 1.05}px 'Plus Jakarta Sans', system-ui, sans-serif`;
      ctx.lineWidth = 6;
      ctx.strokeText(subText, canvas.width / 2, canvas.height / 2 + 36);
      ctx.fillStyle = subColor;
      ctx.fillText(subText, canvas.width / 2, canvas.height / 2 + 36);
    } else {
      ctx.strokeText(fullTitle, canvas.width / 2, canvas.height / 2);
      ctx.fillStyle = textColor;
      ctx.fillText(fullTitle, canvas.width / 2, canvas.height / 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(scale[0], scale[1], scale[2]);
  sprite.renderOrder = 999;

  return sprite;
}
