import { useProfileStore } from "@/store/profilStore";
import {
  IconDashboard ,
  IconUsers ,
  IconAlertCircle,
  IconAlertTriangle,
  IconClipboardCheck,
  IconShoppingCart,
  IconPackage,
  IconFolders,
  IconTruckDelivery,
  IconStack3Filled,
  IconBuildingWarehouse,
  IconStack2,
  IconStackPush,
  IconSpeakerphone,
} from "@tabler/icons-vue";
import { computed } from "vue";

export const MenuList = computed(() => {
const authStore = useProfileStore();
  const role = String(authStore.connectedUser?.role ?? "")
    .toLowerCase()
    .replace(/\s+/g, "");
  return [
    {
      label: "menu.components",
      path: "/components",
      icon: IconStack3Filled,
      name: "components",
      allow: ["admin", "categorymanager"].includes(role),
      children: [],
    },
    {
      label: "menu.dashboard",
      path: "/dashboard",
      icon: IconDashboard,
      name: "dashboard",
      allow: ["admin", "categorymanager"].includes(role),
      children: [],
    },
    {
      label: "menu.users",
      path: "/users",
      icon: IconUsers,
      name: "users",
      allow: ["admin", "categorymanager"].includes(role),
      children: [],
    },
    {
      label: "menu.alerts",
      path: "/alerts",
      icon: IconAlertCircle,
      name: "alerts",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [],
    },
    {
      label: "menu.sales",
      path: "/sales",
      icon: IconShoppingCart,
      name: "sales",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [],
    },
    {
      label: "menu.stock",
      path: "",
      icon: IconStack2,
      name: "stock",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [
        {
          label: "menu.stock_entries",
          path: "/stock-entries",
          icon: IconStackPush,
          name: "stock_entries",
          allow: ["admin", "categorymanager", "footworker"].includes(role),
        },
        {
          label: "menu.warehouse",
          path: "/warehouse",
          icon: IconBuildingWarehouse,
          name: "warehouse",
          allow: ["admin", "categorymanager"].includes(role),
        },
        {
          label: "menu.inventory_sessions",
          path: "/inventory-sessions",
          icon: IconClipboardCheck,
          name: "inventory_sessions",
          allow: ["admin", "categorymanager", "footworker"].includes(role),
        },
        {
          label: "menu.damaged_items",
          path: "/damaged-items",
          icon: IconAlertTriangle,
          name: "damaged_items",
          allow: ["admin", "categorymanager", "footworker"].includes(role),
        },
      ],
    },
    {
      label: "menu.suppliers",
      path: "/suppliers",
      icon: IconTruckDelivery,
      name: "suppliers",
      allow: ["admin", "categorymanager"].includes(role),
      children: [],
    },
    // {
    //   label: "menu.operations",
    //   path: "",
    //   icon: IconClipboardList,
    //   name: "operations",
    //   allow: ["ADMIN", "CategoryManager", "FootWorker"].includes(role),
    //   children: [
    //     {
    //       label: "menu.operation_entries",
    //       path: "/operation-entries",
    //       icon: IconFileImport,
    //       name: "operation_entries",
    //       allow: ["ADMIN", "CategoryManager", "FootWorker"].includes(role),
    //     },
    //     {
    //       label: "menu.operation_exits",
    //       path: "/operation-exits",
    //       icon: IconFileExport,
    //       name: "operation_exits",
    //       allow: ["ADMIN", "CategoryManager", "FootWorker"].includes(role),
    //     },
    //   ],
    // },
    {
      label: "menu.categories",
      path: "/categories",
      icon: IconFolders,
      name: "categories",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [],
    },
    {
      label: "menu.products",
      path: "/products",
      icon: IconPackage,
      name: "products",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [],
    },
    {
      label: "menu.campaigns",
      path: "/campaigns",
      icon: IconSpeakerphone,
      name: "campaigns",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [],
    },
    {
      label: "menu.transits",
      path: "/transits",
      icon: IconTruckDelivery,
      name: "transits",
      allow: ["admin", "categorymanager", "footworker"].includes(role),
      children: [],
    },
    // {
    //     label: "menu.settings",
    //     path: "/settings",
    //     icon: IconSettings,
    //     name: "settings",
    //     children: []
    // }
  ];
});
