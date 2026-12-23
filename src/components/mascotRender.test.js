import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('open mascot stays below the CSS rendering budget', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { default: Modal } = await server.ssrLoadModule('/src/components/Mascot3DModal.jsx');
    const html = renderToStaticMarkup(createElement(Modal, { open: true, onClose() {} }));
    const elements = (html.match(/<[a-z][\w-]*(?:\s|>)/g) || []).length;
    assert.ok(elements <= 400, `Too many composited elements: ${elements}`);
    assert.equal((html.match(/class="m3d-foot-surface"/g) || []).length, 10);
    assert.ok(!html.includes('m3d-solid-patch'), 'Dense CSS meshes must not return');
    assert.ok(html.includes('m3d-head-sphere') && html.includes('m3d-body-sphere'));
    assert.equal((html.match(/class="m3d-wing-side-volume"/g) || []).length, 2);
    assert.ok(html.includes('m3d-strap-side-volume') && html.includes('m3d-scarf-side-volume'));
    assert.ok(!html.includes('m3d-wing-wall'), 'Intersecting contour walls must not return');
  } finally {
    await server.close();
  }
});
