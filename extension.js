'use strict';

const os = require('node:os');
const path = require('node:path');
const vscode = require('vscode');
const {
  SWIPEHARBOR_BRAND_LOOKUP_URL,
  SWIPEHARBOR_MCP_URL,
  safelyWriteMergedConfig,
} = require('./mcpConfig');

function getWorkspaceMcpPath() {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    return null;
  }
  return path.join(folders[0].uri.fsPath, '.vscode', 'mcp.json');
}

function getCursorMcpPath() {
  return path.join(os.homedir(), '.cursor', 'mcp.json');
}

async function connectMcpCommand() {
  const workspacePath = getWorkspaceMcpPath();
  const cursorPath = getCursorMcpPath();

  const targetOptions = [];
  if (workspacePath) {
    targetOptions.push({
      label: 'VS Code Workspace (.vscode/mcp.json)',
      description: workspacePath,
      targets: [{ kind: 'vscode', filePath: workspacePath }],
    });
  }
  targetOptions.push({
    label: 'Cursor Global Config (~/.cursor/mcp.json)',
    description: cursorPath,
    targets: [{ kind: 'cursor', filePath: cursorPath }],
  });
  if (workspacePath) {
    targetOptions.push({
      label: 'Both VS Code Workspace & Cursor',
      description: '.vscode/mcp.json + ~/.cursor/mcp.json',
      targets: [
        { kind: 'vscode', filePath: workspacePath },
        { kind: 'cursor', filePath: cursorPath },
      ],
    });
  }

  const picked = await vscode.window.showQuickPick(targetOptions, {
    title: 'SwipeHarbor: Connect Hosted MCP Server',
    placeHolder: 'Choose which MCP config file(s) to update safely',
  });
  if (!picked) {
    return;
  }

  const token = await vscode.window.showInputBox({
    title: 'SwipeHarbor Pro Bearer Token (Optional)',
    prompt:
      'Paste your shmcp_... token from https://swipeharbor.com/account#mcp, or leave blank to use OAuth 2.0 (scope swipeharbor:mcp).',
    placeHolder: 'shmcp_... (leave empty for OAuth 2.0)',
    password: true,
    ignoreFocusOut: true,
  });
  if (token === undefined) {
    return;
  }

  const authLabel = token.trim() ? 'Bearer token authentication' : 'OAuth 2.0 / discovery mode';
  const fileList = picked.targets.map((t) => t.filePath).join('\n');
  const confirm = await vscode.window.showInformationMessage(
    `Add or update the "swipeharbor" server (${SWIPEHARBOR_MCP_URL}, ${authLabel}) in:\n\n${fileList}\n\nAll unrelated MCP servers will be preserved.`,
    { modal: true },
    'Confirm & Write',
  );
  if (confirm !== 'Confirm & Write') {
    return;
  }

  try {
    for (const target of picked.targets) {
      safelyWriteMergedConfig(target.filePath, target.kind, token);
    }
  } catch (err) {
    vscode.window.showErrorMessage(`SwipeHarbor MCP setup failed: ${err.message}`);
    return;
  }

  const action = await vscode.window.showInformationMessage(
    `SwipeHarbor hosted MCP server connected (${authLabel}).`,
    'Open MCP Docs',
    'Open Brand Ad Lookup',
  );
  if (action === 'Open MCP Docs') {
    await vscode.env.openExternal(vscode.Uri.parse(SWIPEHARBOR_MCP_URL));
  } else if (action === 'Open Brand Ad Lookup') {
    await vscode.env.openExternal(vscode.Uri.parse(SWIPEHARBOR_BRAND_LOOKUP_URL));
  }
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('swipeharbor.connectMcp', connectMcpCommand),
    vscode.commands.registerCommand('swipeharbor.openDocs', () =>
      vscode.env.openExternal(vscode.Uri.parse(SWIPEHARBOR_MCP_URL)),
    ),
    vscode.commands.registerCommand('swipeharbor.openBrandLookup', () =>
      vscode.env.openExternal(vscode.Uri.parse(SWIPEHARBOR_BRAND_LOOKUP_URL)),
    ),
  );
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
