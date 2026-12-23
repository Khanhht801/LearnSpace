import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('mascot dialog loads one lazy renderer and keeps controls accessible', async () => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-mascot-render-test',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true },
    appType: 'custom',
  });
  try {
    const { default: Modal } = await server.ssrLoadModule('/src/components/Mascot3DModal.jsx');
    const html = renderToStaticMarkup(createElement(Modal, { open: true, onClose() {} }));
    const elements = (html.match(/<[a-z][\w-]*(?:\s|>)/g) || []).length;
    assert.ok(elements <= 150, `Too many DOM elements: ${elements}`);
    assert.ok(html.includes('role="dialog"') && html.includes('aria-modal="true"'));
    assert.ok(html.includes('m3d-render-fallback'), 'Lazy rendering must have a loading fallback');
    assert.ok(html.includes('m3d-zoom-slider') && html.includes('Góc ngang 90°'));
    assert.ok(!html.includes('m3d-head-sphere') && !html.includes('m3d-foot-surface'), 'Flat CSS geometry must not return');
    assert.equal(renderToStaticMarkup(createElement(Modal, { open: false, onClose() {} })), '');
  } finally {
    await server.close();
  }
});
