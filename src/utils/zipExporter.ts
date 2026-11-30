import JSZip from 'jszip';
import { LobbyTextConfig, UnityAssetItem } from '../types/assets';
import { canvasToPngBlob, renderAssetToCanvas } from './assetRenderer';

function buildUnityGuideTxt(assets: UnityAssetItem[]): string {
  const nineSliceLines = assets
    .filter((a) => a.isNineSlice && a.nineSlice)
    .slice(0, 30)
    .map(
      (a) =>
        `  - ${a.folder}/${a.fileName} (${a.width}x${a.height}) -> Border: L=${a.nineSlice!.left}, B=${a.nineSlice!.bottom}, R=${a.nineSlice!.right}, T=${a.nineSlice!.top}`
    )
    .join('\n');

  return `DARA UNITY UI KIT - IMPORT & SETUP GUIDE
=========================================

1. CANVAS SETUP (1080 x 1920 Portrait)
- Canvas -> Render Mode: Screen Space - Overlay
- Canvas Scaler -> UI Scale Mode: Scale With Screen Size
- Reference Resolution: X = 1080, Y = 1920
- Screen Match Mode: Match Width Or Height (0.5)

2. TEXTURE IMPORT SETTINGS (All PNG files)
- Texture Type: Sprite (2D and UI)
- Sprite Mode: Single
- Alpha Is Transparency: Checked (true)
- Wrap Mode: Clamp
- Filter Mode: Bilinear
- Max Size: 2048
- Compression: High Quality

3. ANIMATED VFX SPRITE SHEETS (4x2 Grid - 8 Frames)
- Any asset exported via "Sprite Sheet متحرک (4x2 PNG)" uses 4 Columns x 2 Rows (8 looping frames).
- In Unity Inspector: Set Texture Type = Sprite (2D and UI), Sprite Mode = Multiple.
- Open Sprite Editor -> Slice -> Type: Grid By Cell Count -> C = 4, R = 2 -> Slice -> Apply.
- Drag all 8 sliced sprites into a Canvas UI Image / Scene to auto-create a Unity Animation Clip.

4. SHOP & VOICE ROOM DATA (DARA_Unity_Catalog.json)
- Use DARA_Unity_Catalog.json to automatically load prices, tiers (1..5), currencies (coin/gem), isAnimated flags, and recommended flags into your Unity ShopManager / VoiceGiftManager.
- Price Box UI: Place shop_price_box_coin_9slice.png / shop_price_box_gem_9slice.png directly below each shop item card.

5. 9-SLICE SPRITE EDITOR BORDERS (Sample Left, Bottom, Right, Top)
${nineSliceLines}
`;
}

export async function exportAssetsZip(
  assets: UnityAssetItem[],
  config: LobbyTextConfig,
  onProgress?: (current: number, total: number, fileName: string) => void,
  packName = 'DARA_Unity_UI_Pack'
): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder(packName)!;

  for (let i = 0; i < assets.length; i++) {
    const item = assets[i];
    onProgress?.(i + 1, assets.length, item.fileName);
    const canvas = await renderAssetToCanvas(item.id, config);
    const blob = await canvasToPngBlob(canvas);
    root.file(`${item.folder}/${item.fileName}`, blob);
  }

  root.file('UNITY_IMPORT_GUIDE.txt', buildUnityGuideTxt(assets));
  root.file(
    'DARA_Unity_Catalog.json',
    JSON.stringify(
      assets.map((a) => ({
        id: a.id,
        fileName: a.fileName,
        folder: a.folder,
        category: a.category,
        titleFa: a.titleFa,
        tier: a.tier ?? null,
        tierIndex: a.tierIndex ?? null,
        price: a.price ?? null,
        currency: a.currency ?? null,
        isRecommended: Boolean(a.isRecommended),
        discountPercent: a.discountPercent ?? null,
        isAnimated: Boolean(a.isAnimated),
        isFreeUnlock: Boolean(a.isFreeUnlock),
        unlockLevel: a.unlockLevel ?? null,
        boosterHours: a.boosterHours ?? null,
        boosterPerksFa: a.boosterPerksFa ?? null,
        width: a.width,
        height: a.height,
        isNineSlice: a.isNineSlice,
        nineSlice: a.nineSlice ?? null,
      })),
      null,
      2
    )
  );
  return zip.generateAsync({ type: 'blob' });
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
