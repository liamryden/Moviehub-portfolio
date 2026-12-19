import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from '../src/app/app.config';
import { App } from '../src/app/app';
import { connect } from './backend';

async function start() {
  const response = await fetch('/api/config', { cache: 'no-store' });
  if (!response.ok) throw new Error('Configuration missing');
  connect(await response.json());
  await bootstrapApplication(App, appConfig);
}

start().catch(() => {
  document.body.textContent = 'MovieHub Live could not start. Check the local configuration and restart the server.';
});
