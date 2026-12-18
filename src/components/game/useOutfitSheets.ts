import { useEffect, useRef, useState } from 'react';
import walk from '@/assets/menina_animacoes.png.asset.json';
import walkParts from '@/assets/menina_animacoes_pecas.png.asset.json';
import swing from '@/assets/menina_balanco.png.asset.json';
import swingParts from '@/assets/menina_balanco_pecas.png.asset.json';
import sit from '@/assets/menina_sentando.png.asset.json';
import sitParts from '@/assets/menina_sentando_pecas.png.asset.json';
import avatar from '@/assets/avatar_menina.png.asset.json';
import avatarParts from '@/assets/avatar_menina_pecas.png.asset.json';
import { isDefaultOutfit, recolor, type Outfit } from './outfit';

const SOURCES = { walk: [walk.url, walkParts.url], swing: [swing.url, swingParts.url], sit: [sit.url, sitParts.url], avatar: [avatar.url, avatarParts.url] } as const;
type Key = keyof typeof SOURCES;
export type OutfitSheets = Record<Key, string>;
const ORIGINAL: OutfitSheets = { walk: walk.url, swing: swing.url, sit: sit.url, avatar: avatar.url };
const KEYS = Object.keys(SOURCES) as Key[];

async function pixelsOf(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('canvas unavailable');
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** The girl's sprite sheets and avatar repainted with the chosen outfit; the original art until the repaint is ready. */
export function useOutfitSheets(outfit: Outfit): OutfitSheets {
  const [sheets, setSheets] = useState(ORIGINAL);
  const loaded = useRef<Promise<Record<Key, [ImageData, ImageData]>> | null>(null);
  useEffect(() => {
    if (isDefaultOutfit(outfit)) { setSheets(ORIGINAL); return; }
    let stale = false;
    const made: string[] = [];
    loaded.current ??= Promise.all(KEYS.map(async (k) => [k, await Promise.all([pixelsOf(SOURCES[k][0]), pixelsOf(SOURCES[k][1])])] as const)).then((e) => Object.fromEntries(e) as Record<Key, [ImageData, ImageData]>);
    void loaded.current.then(async (data) => {
      const urls = await Promise.all(KEYS.map(async (k) => {
        const [art, mask] = data[k];
        const canvas = document.createElement('canvas');
        canvas.width = art.width; canvas.height = art.height;
        const painted = new ImageData(art.width, art.height);
        painted.data.set(art.data);
        recolor(painted.data, mask.data, outfit);
        canvas.getContext('2d')?.putImageData(painted, 0, 0);
        const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
        const url = blob ? URL.createObjectURL(blob) : SOURCES[k][0];
        if (blob) made.push(url);
        const img = new Image();
        img.src = url;
        await img.decode();
        return [k, url] as const;
      }));
      if (!stale) setSheets(Object.fromEntries(urls) as OutfitSheets);
    }).catch(() => { if (!stale) setSheets(ORIGINAL); });
    // Old sheets are released a little after the swap so a frame still on screen never loses its image.
    return () => { stale = true; window.setTimeout(() => made.forEach((u) => URL.revokeObjectURL(u)), 1000); };
  }, [outfit]);
  return sheets;
}
