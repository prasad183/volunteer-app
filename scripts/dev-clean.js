#!/usr/bin/env node
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');

const runSync = (command, args, options = {}) => {
  try {
    console.log(`> ${command} ${args.join(' ')}`);
    const result = spawnSync(command, args, {
      stdio: 'inherit',
      shell: false,
      ...options,
    });

    if (result.error) {
      console.warn(`⚠️  Failed to execute ${command}:`, result.error.message);
    }
  } catch (error) {
    console.warn(`⚠️  Error running ${command}:`, error.message);
  }
};

console.log('🧹 Cleaning development environment...');

// Kill stray node processes (best effort)
runSync('taskkill', ['/IM', 'node.exe', '/F']);

// Reset adb reverse mappings
runSync('adb', ['reverse', '--remove-all']);
runSync('adb', ['reverse', 'tcp:5000', 'tcp:5000']);
runSync('adb', ['reverse', 'tcp:8081', 'tcp:8081']);

const spawnPersistent = (command, args, name) => {
  console.log(`🚀 Starting ${name}: ${command} ${args.join(' ')}`);
  const child = spawn(command, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  child.on('exit', (code) => {
    console.log(`ℹ️  ${name} exited with code ${code ?? 'null'}`);
  });

  child.on('error', (error) => {
    console.error(`❌ Failed to launch ${name}:`, error.message);
  });

  return child;
};

// Start backend and Metro server
const backend = spawnPersistent('npm', ['run', 'dev', '--prefix', 'backend'], 'Backend');
const metro = spawnPersistent('npx', ['react-native', 'start', '--reset-cache'], 'Metro');

process.on('SIGINT', () => {
  console.log('👋 Shutting down dev processes...');
  backend.kill();
  metro.kill();
  process.exit(0);
});


