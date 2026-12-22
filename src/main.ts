import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import router from "./router/midleWare.ts";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { createI18n } from 'vue-i18n'
import ui from '@nuxt/ui/vue-plugin'
import en from './locales/en-GB.json'
import fr from './locales/fr-FR.json'

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const i18n = createI18n({
  legacy: false,
  locale: 'fr-FR',
  fallbackLocale: 'en-GB',
  messages: {
    'en-GB': en,
    'fr-FR': fr,
  }
})

createApp(App)
  .use(pinia)
  .use(router)
  .use(i18n)
  .use(ui)
  .mount("#app");
  