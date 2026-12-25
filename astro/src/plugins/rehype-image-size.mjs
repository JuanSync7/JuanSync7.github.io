// Gives every picture in a post or article the width and height of its file, so the page keeps its
// place for it and the text below does not jump when it arrives, and lets it load when the reader is
// near it. Only pictures served from public/ are read; one that already states a size is left as written.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC = new URL('../../public/', import.meta.url);

// An <img> written as Markdown is an element; one written as a tag in an .mdx file is a JSX node.
const isJsx = (n) => (n.type === 'mdxJsxFlowElement' || n.type === 'mdxJsxTextElement') && n.name === 'img';
const isImg = (n) => (n.type === 'element' && n.tagName === 'img') || isJsx(n);
const get = (n, name) => (isJsx(n) ? n.attributes.find((a) => a.name === name)?.value : n.properties?.[name]);
const set = (n, name, value) => {
  if (get(n, name) !== undefined) return;
  if (isJsx(n)) n.attributes.push({ type: 'mdxJsxAttribute', name, value: String(value) });
  else n.properties = { ...n.properties, [name]: value };
};

function images(node, found = []) {
  if (isImg(node)) found.push(node);
  for (const child of node.children ?? []) images(child, found);
  return found;
}

export default function rehypeImageSize() {
  return async (tree) => {
    for (const img of images(tree)) {
      const src = get(img, 'src');
      if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) continue;
      set(img, 'loading', 'lazy');
      set(img, 'decoding', 'async');
      if (get(img, 'width') !== undefined || get(img, 'height') !== undefined) continue;
      const file = new URL(`.${src.split(/[?#]/)[0]}`, PUBLIC);
      if (!existsSync(fileURLToPath(file))) continue;
      const { width, height } = await sharp(fileURLToPath(file)).metadata();
      if (!width || !height) continue;
      set(img, 'width', width);
      set(img, 'height', height);
    }
  };
}
