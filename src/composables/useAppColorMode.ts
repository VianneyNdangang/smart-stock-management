import { createGlobalState, useColorMode } from "@vueuse/core";

export const useAppColorMode = createGlobalState(() =>
  useColorMode({
    storageKey: "theme",
    attribute: "class",
    initialValue: "light",
    modes: {
      light: "",
      dark: "dark",
    },
  }),
);
