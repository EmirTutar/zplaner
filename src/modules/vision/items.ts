export const boardItemKinds = ["image", "quote", "goal", "color"] as const;

export type BoardItemKind = (typeof boardItemKinds)[number];

export type ItemBox = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export function clampItemBox(box: ItemBox): ItemBox {
  return {
    x: Math.round(box.x),
    y: Math.round(box.y),
    w: Math.max(80, Math.round(box.w)),
    h: Math.max(80, Math.round(box.h)),
  };
}

export const defaultItemSize: Record<BoardItemKind, { w: number; h: number }> = {
  image: { w: 220, h: 180 },
  quote: { w: 240, h: 140 },
  goal: { w: 200, h: 120 },
  color: { w: 140, h: 140 },
};
