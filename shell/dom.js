// el('button', { onclick: play }, 'Play')
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k in node) node[k] = v; else node.setAttribute(k, v);
  node.append(...children);
  return node;
}
export const isTouch = () => matchMedia('(pointer: coarse)').matches;
