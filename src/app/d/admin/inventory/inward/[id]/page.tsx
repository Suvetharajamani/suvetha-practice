"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { InwardEntry, PaymentStatus } from "@anujs.dev/inventory-types-utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  FileText,
  Link2,
  Receipt,
  Store,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function InwardDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [openBillUrl, setOpenBillUrl] = useState(false);
  const [openPaymentStatus, setOpenPaymentStatus] = useState(false);
  const { toast } = useToast();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["inward", id],
    queryFn: async () => {
      const { data } = await client.get(`im/inwards/${id}`);
      return data;
    },
  });

  const { mutate: updateBill, isPending: isUpdating } = useMutation({
    mutationFn: async (values: {
      bill_url?: string;
      payment_status?: PaymentStatus;
    }) => {
      const { data } = await client.patch(`im/inwards/${id}`, values);
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Inward updated successfully",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        className: "bg-green-700 text-white",
      });
      setBillUrl("");
      // @ts-ignore
      setPaymentStatus(null);
      refetch();
      setOpenBillUrl(false);
      setOpenPaymentStatus(false);
    },
    onError: () => {
      toast({
        title: "Failed to update inward",
        description: "Please try again or contact support",
        variant: "destructive",
      });
    },
  });

  const [billUrl, setBillUrl] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    PaymentStatus.UNPAID
  );

  useEffect(() => {
    if (data) {
      setBillUrl(data.bill_url || "");
      setPaymentStatus(data.payment_status || PaymentStatus.UNPAID);
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center mb-6">
          <Skeleton className="h-8 w-[200px]" />
        </div>
        <Card className="border-gray-200 shadow-sm mb-6">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <Skeleton className="h-5 w-[150px]" />
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-[100px] mb-2" />
                  <Skeleton className="h-5 w-[150px]" />
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Skeleton className="h-9 w-[150px]" />
            </div>
          </CardContent>
        </Card>

        <div className="mb-4">
          <Skeleton className="h-6 w-[150px]" />
        </div>
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-0">
            <div className="h-[300px] flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-emerald-800">Loading inward details...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load inward details
          </p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the information
          </p>
          <div className="flex justify-center gap-3">
            <Button
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => router.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
            </Button>
            <Button
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => refetch()}
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const totalAmount = data.entries.reduce(
    (sum: number, entry: InwardEntry) => sum + Number(entry.amount),
    0
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center mb-6">
        <Link
          href="/d/admin/inventory"
          className="text-emerald-700 hover:text-emerald-800 flex items-center text-sm font-medium mr-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Inventory
        </Link>
        <h1 className="text-2xl font-bold text-emerald-800">Inward Details</h1>
      </div>

      <Card className="border-gray-200 shadow-sm mb-6">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
            <Receipt className="mr-2 h-5 w-5 text-emerald-600" />
            Inward Information
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500">Vendor Name</p>
              <p className="font-medium flex items-center">
                <User className="h-4 w-4 mr-1.5 text-emerald-600" />
                {data.vendor.name}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500">Store Name</p>
              <p className="font-medium flex items-center">
                <Store className="h-4 w-4 mr-1.5 text-emerald-600" />
                {data.vendor.store_name}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500">GSTIN</p>
              <p className="font-medium">{data.vendor.gstin || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500">Bill No</p>
              <p className="font-medium flex items-center">
                <FileText className="h-4 w-4 mr-1.5 text-emerald-600" />
                {data.bill_no}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500">Bill Date</p>
              <p className="font-medium">
                {format(new Date(data.date), "dd MMM yyyy")}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500">
                Payment Status
              </p>
              <Badge
                className={
                  data.payment_status === "PAID"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : data.payment_status === "PENDING"
                    ? "bg-amber-100 text-amber-800 border-amber-200"
                    : "bg-red-100 text-red-800 border-red-200"
                }
              >
                {data.payment_status}
              </Badge>
            </div>
            {data.payment_date && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-500">
                  Payment Date
                </p>
                <p className="font-medium">
                  {format(new Date(data.payment_date), "dd MMM yyyy - h:mm a")}
                </p>
              </div>
            )}
            {data.bill_url && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-500">Bill URL</p>
                <Link
                  href={data.bill_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />
                  View Bill
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center pt-6 gap-3">
            <Dialog open={openBillUrl} onOpenChange={setOpenBillUrl}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <Link2 className="mr-2 h-4 w-4" />
                  Update Bill URL
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="text-emerald-800">
                    Update Bill URL
                  </DialogTitle>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateBill({
                      bill_url: billUrl,
                    });
                  }}
                  className="space-y-4 pt-2"
                >
                  <Input
                    type="url"
                    value={billUrl}
                    onChange={(e) => setBillUrl(e.target.value)}
                    placeholder="Enter bill URL"
                    className="border-gray-200 focus:ring-emerald-500"
                  />
                  <Button
                    disabled={!billUrl || isUpdating}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    type="submit"
                  >
                    {isUpdating ? "Updating..." : "Update Bill URL"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog
              open={openPaymentStatus}
              onOpenChange={setOpenPaymentStatus}
            >
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Update Payment Status
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="text-emerald-800">
                    Update Payment Status
                  </DialogTitle>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateBill({
                      payment_status: paymentStatus,
                    });
                  }}
                  className="space-y-4 pt-2"
                >
                  <Select
                    value={paymentStatus}
                    onValueChange={(value) =>
                      setPaymentStatus(value as PaymentStatus)
                    }
                  >
                    <SelectTrigger className="border-gray-200 focus:ring-emerald-500">
                      <SelectValue placeholder="Select payment status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PaymentStatus.PAID}>Paid</SelectItem>
                      <SelectItem value={PaymentStatus.UNPAID}>
                        Unpaid
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    type="submit"
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Update Payment Status"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold text-emerald-800">
              Inward Entries
            </CardTitle>
            <div className="text-sm font-medium text-emerald-700">
              Total Amount: ₹{totalAmount}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-center text-emerald-700 font-medium w-[80px]">
                    S. No
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Item
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Company Name
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Expiry Date
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    HSN/SAC
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    GST Rate
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Quantity
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Rate/Quantity
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Unit
                  </TableHead>
                  <TableHead className="text-center text-emerald-700 font-medium">
                    Amount
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.entries.map(
                  (entry: InwardEntry & { id: string }, index: number) => (
                    <TableRow key={entry.id} className="hover:bg-emerald-50">
                      <TableCell className="text-center font-medium">
                        {index + 1}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.foodItem.name}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.company_name}
                      </TableCell>
                      <TableCell className="text-center">
                        {format(entry.manufacuting_date, "dd MMM yyyy")}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.hsn_sac || "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.gst_rate}%
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.quantity}
                      </TableCell>
                      <TableCell className="text-center">
                        ₹{entry.rate}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.foodItem.unit}
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        ₹{entry.amount}
                      </TableCell>
                    </TableRow>
                  )
                )}
                {data.entries.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="h-24 text-center text-gray-500"
                    >
                      No entries found for this inward.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
