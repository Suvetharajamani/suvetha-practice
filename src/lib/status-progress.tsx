import { OrderStatus } from "@anujs.dev/inventory-types-utils";
import {
  AlertCircle,
  CheckCircle2,
  CookingPot,
  Truck,
  XCircle,
  Package,
} from "lucide-react";

export function getStatusProgress(status: OrderStatus): number {
  switch (status) {
    case OrderStatus.PENDING:
      return 0;
    case OrderStatus.ACCEPTED:
      return 25;
    case OrderStatus.PREPARING:
      return 50;
    case OrderStatus.COMPLETED:
      return 75;
    case OrderStatus.DELIVERED:
      return 100;
    case OrderStatus.CANCELLED:
      return 0;
    default:
      return 0;
  }
}

export function getStatusIcon(status: OrderStatus) {
  switch (status) {
    case "PENDING":
      return <AlertCircle className="h-4 w-4" />;
    case "ACCEPTED":
      return <CheckCircle2 className="h-4 w-4" />;
    case "PREPARING":
      return <CookingPot className="h-4 w-4" />;
    case "COMPLETED":
      return <Truck className="h-4 w-4" />;
    case "CANCELLED":
      return <XCircle className="h-4 w-4" />;
    default:
      return <Package className="h-4 w-4" />;
  }
}

export function getStatusColor(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.PENDING:
      return "bg-amber-100 text-amber-800 border-amber-200";
    case OrderStatus.ACCEPTED:
      return "bg-blue-100 text-blue-800 border-blue-200";
    case OrderStatus.PREPARING:
      return "bg-orange-100 text-orange-800 border-orange-200";
    case OrderStatus.COMPLETED:
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case OrderStatus.DELIVERED:
      return "bg-green-100 text-green-800 border-green-200";
    case OrderStatus.CANCELLED:
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}

export function getProgressColor(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.PENDING:
      return "bg-amber-400";
    case OrderStatus.ACCEPTED:
      return "bg-green-500";
    case OrderStatus.PREPARING:
      return "bg-orange-400";
    case OrderStatus.COMPLETED:
      return "bg-emerald-500";
    case OrderStatus.DELIVERED:
      return "bg-green-500";
    case OrderStatus.CANCELLED:
      return "bg-red-400";
    default:
      return "bg-gray-400";
  }
}
