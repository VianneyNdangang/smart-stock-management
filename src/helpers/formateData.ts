export interface AlertMessageType {
  type: "success" | "danger" | "warning" | "info";
  title: string;
  message: string;
}

export const formatRole = (role: string, t: (key: string) => string) => {
  switch (role) {
    case "ADMIN":
      return t("user.role.admin");
    case "CATEGORY MANAGER":
      return t("user.role.categoryManager");
    case "FOOT WORKER":
      return t("user.role.footWorker");
    case "MAINTAINER":
      return t("user.role.maintainer");
    default:
      return role;
  }
};

export const formatStatus = (
  status: "pending"|"completed"|"cancelled"|"active",
  t: (key: string) => string
) => {
  let text = "success";
  let color = "success";

  switch (status) {
    case "pending":
      text = t("sales.columns.status.pending");
      color = "warning";
      break;

    case "completed":
      text = t("sales.columns.status.completed");
      color = "success";
      break;

     case "active":
      text = t("sales.columns.status.active");
      color = "primary";
      break;

    case "cancelled":
      text = t("sales.columns.status.cancelled");
      color = "danger";
      break;
  }

  return { text, color };
};


export const getAlertType = (
  priorityScore: number
): AlertMessageType["type"] => {
  if (priorityScore >= 90) {
    return "danger";
  }

  if (priorityScore >= 40) {
    return "warning";
  }

  return "info";
};

export const formatAlertMessage = (alert: any): AlertMessageType => {
  const reasons = alert.priorityReasons || [];

  const hasExpiry = reasons.includes("approaching_expiry");
  const hasHighVelocity = reasons.includes("high_velocity");

  const type = getAlertType(alert.priorityScore);

  if (hasExpiry) {
    return {
      type,
      title: "Expiration proche",
      message:
        `Le produit ${alert.SKU} au dépôt ${alert.name} ` +
        `arrive à expiration dans ${alert.nearestExpiryDate} jours. ` +
        `Stock actuel : ${alert.currentStock} unités. ` +
        `Réapprovisionnement recommandé : ${alert.suggestedRestockUnit} unités.`,
    };
  }

  if (hasHighVelocity) {
    return {
      type,
      title: "Vente rapide",
      message:
        `Le produit ${alert.SKU} au dépôt ${alert.name} ` +
        `présente une forte vitesse de vente. ` +
        `Stock actuel : ${alert.currentStock} unités. ` +
        `Réapprovisionnement recommandé : ${alert.suggestedRestockUnit} unités.`,
    };
  }

  if (alert.currentStock === 0) {
    return {
      type,
      title: "Stock épuisé",
      message:
        `Le produit ${alert.SKU} est épuisé au dépôt ${alert.name}. ` +
        `Un réapprovisionnement de ${alert.suggestedRestockUnit} unités est recommandé.`,
    };
  }

  return {
    type,
    title: "Alerte stock",
    message:
      `Le produit ${alert.SKU} au dépôt ${alert.name} ` +
      `nécessite une attention particulière. ` +
      `Stock actuel : ${alert.currentStock} unités.`,
  };
};