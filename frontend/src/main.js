/**
 * Main Entry Point - SIPeKaK DPUPR
 * Developer ID / Signature: Oultra29
 */

import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import './assets/accessibility.css';

const app = createApp(App);
app.use(router);
app.mount('#app');