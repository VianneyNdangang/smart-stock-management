import { type RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/dashboard",
    meta: { requiresAuth: true },
    children: [
      {
        path: "components",
        name: "components",
        component: () => import("@/views/componentsDoc/ComponentsView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "dashboard",
        alias: "",
        name: "dashboard",
        component: () => import("@/views/dashboard/DashboardView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "users",
        name: "users",
        component: () => import("@/views/users/UsersView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "alerts",
        name: "alerts",
        component: () => import("@/views/alerts/AlertsView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "sales",
        name: "sales",
        component: () => import("@/views/sales/SalesView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "sale-detail/:id",
        name: "sale_detail",
        component: () => import("@/views/sales/SaleDetailView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "stock-entries",
        name: "stock_entries",
        component: () => import("@/views/stock/StockEntriesView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "stock-detail/:id",
        name: "stock_detail",
        component: () => import("@/views/stock/BatchesDetail.vue"),
         meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "warehouse",
        name: "warehouse",
        component: () => import("@/views/stock/warehouse/WarehouseView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "warehouse-detail/:id",
        name: "warehouse_detail",
        component: () => import("@/views/stock/warehouse/WarehouseDetailView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "inventory-sessions",
        name: "inventory_sessions",
        component: () => import("@/views/stock/inventory/InventorySessionsView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "inventory-session/:id",
        name: "inventory_session_detail",
        component: () => import("@/views/stock/inventory/InventorySessionDetailView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "damaged-items",
        name: "damaged_items",
        component: () => import("@/views/stock/damaged/DamagedItemsView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "suppliers",
        name: "suppliers",
        component: () => import("@/views/suppliers/SuppliersView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "supplier-detail/:id",
        name: "supplier_detail",
        component: () => import("@/views/suppliers/SupplierDetailView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "operation-entries",
        name: "operation_entries",
        component: () => import("@/views/users/UsersView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "operation-exits",
        name: "operation_exits",
        component: () => import("@/views/users/UsersView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      // {
      //   path: "settings",
      //   name: "settings",
      //   component: UsersView,
      //   meta: {
      //     requiresAuth: true,
      //     roles: ["admin", "CategoryManager"],
      //   },
      // },
      {
        path: "categories",
        name: "categories",
        component: () => import("@/views/categories/CategoriesView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "category-detail/:id",
        name: "category_detail",
        component: () => import("@/views/categories/CategoryDetail.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "products",
        name: "products",
        component: () => import("@/views/products/ProductsView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager", "FootWorker"],
        },
      },
      {
        path: "campaigns",
        name: "campaigns",
        component: () => import("@/views/promotions/CampaignsView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "campaign-detail/:id",
        name: "campaign_detail",
        component: () => import("@/views/promotions/CampaignDetailView.vue"),
        meta: {
          requiresAuth: true,
          roles: ["admin", "CategoryManager"],
        },
      },
      {
        path: "transits",
        name: "transits",
        component: () => import("@/views/promotions/CampaignsView.vue"),
        meta: {
          requiresAuth: true,
          roles:  ["admin","CategoryManager"],
        },
      },
      {
        path: `product-detail/:id`,
        name: "product_detail",
        component: () => import("@/views/products/ProductDetail.vue"),
        meta: {
          requiresAuth: true,
          roles:  ["admin","CategoryManager", "FootWorker"],
        },
      },
    ],
  },
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/security/LoginView.vue"),
    meta: { hideNavigation: true },
  },
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("@/views/security/NotFoundView.vue"),
    meta: { hideNavigation: true },
  },
  {
    path: "/403",
    name: "forbidden",
    component: () => import("@/views/security/ForbiddenView.vue"),
    meta: { hideNavigation: true },
  },
];
export default routes;
