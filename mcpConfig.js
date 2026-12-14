'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SWIPEHARBOR_MCP_URL = 'https://swipeharbor.com/mcp';
const SWIPEHARBOR_BRAND_LOOKUP_URL = 'https://swipeharbor.com/brand-ad-lookup';
const SERVER_KEY = 'swipeharbor';

function parseExistingJsonObject(existingText, filePath) {
  if (existingText === null || existingText === undefined || existingText.trim() === '') {
    return {};
  }
  let parsed;
  try {
    parsed = JSON.parse(existingText);
  } catch (err) {
    throw new Error(
      `Refusing to overwrite invalid JSON in ${filePath}: ${err.message}. Fix the JSON syntax manually first.`,
    );
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(
      `Refusing to overwrite ${filePath}: top-level JSON value must be an object.`,
    );
  }
  return parsed;
}

function buildVsCodeServerEntry(token) {
  const cleanToken = typeof token === 'string' ? token.trim() : '';
  if (cleanToken) {
    return {
      type: 'http',
      url: SWIPEHARBOR_MCP_URL,
      headers: {
        Authorization: `Bearer ${cleanToken}`,
      },
    };
  }
  // OAuth 2.0 / unauthenticated discovery mode per https://swipeharbor.com/server.json
  return {
    type: 'http',
    url: SWIPEHARBOR_MCP_URL,
  };
}

function buildCursorServerEntry(token) {
  const cleanToken = typeof token === 'string' ? token.trim() : '';
  if (cleanToken) {
    return {
      url: SWIPEHARBOR_MCP_URL,
      headers: {
        Authorization: `Bearer ${cleanToken}`,
      },
    };
  }
  return {
    url: SWIPEHARBOR_MCP_URL,
  };
}

function mergeVsCodeMcpConfig(existingText, { token = '', filePath = '.vscode/mcp.json' } = {}) {
  const root = parseExistingJsonObject(existingText, filePath);
  if (
    root.servers !== undefined &&
    (root.servers === null || typeof root.servers !== 'object' || Array.isArray(root.servers))
  ) {
    throw new Error(`Refusing to overwrite ${filePath}: "servers" must be a JSON object.`);
  }
  const merged = {
    ...root,
    servers: {
      ...(root.servers || {}),
      [SERVER_KEY]: buildVsCodeServerEntry(token),
    },
  };
  return `${JSON.stringify(merged, null, 2)}\n`;
}

function mergeCursorMcpConfig(existingText, { token = '', filePath = '~/.cursor/mcp.json' } = {}) {
  const root = parseExistingJsonObject(existingText, filePath);
  if (
    root.mcpServers !== undefined &&
    (root.mcpServers === null || typeof root.mcpServers !== 'object' || Array.isArray(root.mcpServers))
  ) {
    throw new Error(`Refusing to overwrite ${filePath}: "mcpServers" must be a JSON object.`);
  }
  const merged = {
    ...root,
    mcpServers: {
      ...(root.mcpServers || {}),
      [SERVER_KEY]: buildCursorServerEntry(token),
    },
  };
  return `${JSON.stringify(merged, null, 2)}\n`;
}

function safelyWriteMergedConfig(filePath, targetKind, token) {
  const existingText = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
  const nextContent =
    targetKind === 'cursor'
      ? mergeCursorMcpConfig(existingText, { token, filePath })
      : mergeVsCodeMcpConfig(existingText, { token, filePath });

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, nextContent, 'utf8');
  return nextContent;
}

module.exports = {
  SERVER_KEY,
  SWIPEHARBOR_BRAND_LOOKUP_URL,
  SWIPEHARBOR_MCP_URL,
  buildCursorServerEntry,
  buildVsCodeServerEntry,
  mergeCursorMcpConfig,
  mergeVsCodeMcpConfig,
  safelyWriteMergedConfig,
};
