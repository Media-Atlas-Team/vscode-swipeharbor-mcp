import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const {
  SWIPEHARBOR_MCP_URL,
  mergeCursorMcpConfig,
  mergeVsCodeMcpConfig,
  safelyWriteMergedConfig,
} = require('./mcpConfig.js');

test('package.json uses Media Atlas publisher, zero dependencies, and required commands', () => {
  assert.equal(pkg.publisher, 'media-atlas');
  assert.equal(pkg.name, 'swipeharbor-mcp');
  assert.equal(pkg.author.name, 'Media Atlas');
  assert.equal(pkg.author.email, 'contact@mediaatl.as');
  assert.deepEqual(pkg.dependencies, {});
  assert.ok(pkg.contributes.commands.some((c) => c.command === 'swipeharbor.connectMcp'));
  assert.ok(fs.existsSync(new URL('./media/icon.png', import.meta.url)));
});

test('mergeVsCodeMcpConfig preserves unrelated servers, inputs, and top-level keys (Bearer mode)', () => {
  const existing = JSON.stringify({
    inputs: [{ id: 'other-key', type: 'promptString', description: 'Other' }],
    servers: {
      github: { type: 'http', url: 'https://api.githubcopilot.com/mcp/' },
    },
    customMeta: { keep: true },
  });

  const merged = JSON.parse(mergeVsCodeMcpConfig(existing, { token: 'shmcp_abc123' }));
  assert.deepEqual(merged.customMeta, { keep: true });
  assert.equal(merged.inputs.length, 1);
  assert.equal(merged.servers.github.url, 'https://api.githubcopilot.com/mcp/');
  assert.deepEqual(merged.servers.swipeharbor, {
    type: 'http',
    url: SWIPEHARBOR_MCP_URL,
    headers: { Authorization: 'Bearer shmcp_abc123' },
  });
});

test('mergeVsCodeMcpConfig supports OAuth 2.0 mode when token is omitted', () => {
  const merged = JSON.parse(mergeVsCodeMcpConfig(null, { token: '   ' }));
  assert.deepEqual(merged.servers.swipeharbor, {
    type: 'http',
    url: SWIPEHARBOR_MCP_URL,
  });
});

test('mergeCursorMcpConfig preserves unrelated mcpServers and writes swipeharbor entry', () => {
  const existing = JSON.stringify({
    mcpServers: {
      postgres: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-postgres'] },
    },
  });

  const merged = JSON.parse(mergeCursorMcpConfig(existing, { token: 'shmcp_cursor' }));
  assert.equal(merged.mcpServers.postgres.command, 'npx');
  assert.deepEqual(merged.mcpServers.swipeharbor, {
    url: SWIPEHARBOR_MCP_URL,
    headers: { Authorization: 'Bearer shmcp_cursor' },
  });
});

test('fails closed and refuses to overwrite corrupt JSON config files', () => {
  assert.throws(
    () => mergeVsCodeMcpConfig('{ "servers": broken', { token: 'shmcp_1' }),
    /Refusing to overwrite invalid JSON/,
  );
  assert.throws(
    () => mergeCursorMcpConfig('["not-an-object"]', { token: 'shmcp_1' }),
    /top-level JSON value must be an object/,
  );
});

test('safelyWriteMergedConfig round-trips on disk without clobbering sibling servers', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-mcp-test-'));
  try {
    const target = path.join(tmpDir, '.vscode', 'mcp.json');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(
      target,
      JSON.stringify({ servers: { existing: { type: 'http', url: 'https://example.com/mcp' } } }),
      'utf8',
    );
    safelyWriteMergedConfig(target, 'vscode', 'shmcp_disk');
    const finalObj = JSON.parse(fs.readFileSync(target, 'utf8'));
    assert.equal(finalObj.servers.existing.url, 'https://example.com/mcp');
    assert.equal(finalObj.servers.swipeharbor.headers.Authorization, 'Bearer shmcp_disk');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
