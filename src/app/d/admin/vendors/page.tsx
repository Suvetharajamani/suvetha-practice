"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import client from "@/lib/client";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { z } from "zod";
import AutoForm, { AutoFormSubmit } from "@/components/ui/auto-form";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Edit2Icon,
  Plus,
  Search,
  Store,
  User,
  FileText,
  Phone,
  Mail,
  MapPin,
  Building,
  CreditCard,
  Landmark,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Vendor } from "@anujs.dev/inventory-types-utils/dist/types/vendor";

const vendorSchema = z.object({
  name: z.string().min(1, { message: "Name cannot be empty" }),
  store_name: z.string().min(1, { message: "Store name cannot be empty" }),
  phone_number: z
    .string()
    .regex(/^\d{10}$/, { message: "Phone number must be exactly 10 digits" }),
  gstin: z.string().optional(),
  email: z.string().email().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.coerce.number().optional(),
  vendor_code: z.string().optional(),
  bank_name: z.string().optional(),
  account_number: z.coerce.number().optional(),
  ifsc_code: z.string().optional(),
  branch_name: z.string().optional(),
});

type VendorFormSchema = z.infer<typeof vendorSchema>;

export default function VendorsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Vendor>();
  const [search, setSearch] = useState("");
  const [openEdit, setOpenEdit] = useState(false);
  const [filteredData, setFilteredData] = useState<Vendor[]>();
  const { toast } = useToast();

  const { data: vendors, refetch } = useQuery<{
    data: Vendor[];
    total: number;
  }>({
    queryKey: ["vendors", "with inward"],
    queryFn: async () => {
      const { data } = await client.get("vendor?inwards=true");
      return data;
    },
  });

  const { mutate: addVendor } = useMutation({
    mutationFn: async (vendor: VendorFormSchema) => {
      const { data } = await client.post("vendor", vendor);
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Vendor added successfully",
        className: "bg-green-700 text-white",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
      setOpen(false);
      refetch();
    },
  });

  const { mutate: updateVendor } = useMutation({
    mutationFn: async (vendor: VendorFormSchema) => {
      const { data } = await client.patch(`vendor/${selected?.id}`, vendor);
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Vendor updated successfully",
        className: "bg-green-700 text-white",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
      refetch();
      setSelected(data);
      setOpenEdit(false);
    },
  });

  useEffect(() => {
    if (search !== "") {
      const filteredVendors = vendors?.data.filter(
        (vendor) =>
          vendor.name.toLowerCase().includes(search.toLowerCase()) ||
          vendor.store_name.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredData(filteredVendors);
    } else {
      setFilteredData(vendors?.data);
    }
  }, [search, vendors]);

  function onSubmit(values: VendorFormSchema) {
    addVendor(values);
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Manage Vendors
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Add, edit and manage your vendor information
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#031274] hover:bg-emerald-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> Add Vendor
            </Button>
          </DialogTrigger>
          <DialogOverlay />
          <DialogContent className="max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle className="text-xl text-emerald-800">
                Add New Vendor
              </DialogTitle>
            </DialogHeader>
            <AutoForm
              className="space-y-4"
              fieldConfig={{
                store_name: {
                  label: "Store name",
                  description: "The name of the vendor's store",
                },
                phone_number: {
                  label: "Phone number",
                  description: "10-digit phone number",
                },
                vendor_code: {
                  label: "Vendor code",
                  description: "Unique identifier for this vendor",
                },
                gstin: {
                  label: "GSTIN",
                  description: "GST Identification Number",
                },
                ifsc_code: {
                  label: "IFSC Code",
                  description: "Bank IFSC code",
                },
                branch_name: {
                  label: "Branch Name",
                  description: "Bank branch name",
                },
                account_number: {
                  label: "Account Number",
                  description: "Bank account number",
                },
                bank_name: {
                  label: "Bank Name",
                  description: "Name of the bank",
                },
              }}
              onSubmit={onSubmit}
              formSchema={vendorSchema}
            >
              <AutoFormSubmit className="w-full bg-[#031274] hover:bg-emerald-700">
                Add Vendor
              </AutoFormSubmit>
            </AutoForm>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 shadow-sm">
          <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
            <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
              <Store className="h-5 w-5 mr-2 text-emerald-600" />
              Vendor Directory
            </CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value ?? "")}
                placeholder="Search vendors..."
                className="pl-9 border-gray-200 focus:ring-emerald-500"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-280px)]">
              {filteredData && filteredData.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {filteredData.map((vendor: Vendor) => (
                    <div
                      onClick={() => {
                        if (selected?.id !== vendor.id) {
                          setSelected(vendor);
                        }
                      }}
                      className={`p-4 hover:bg-emerald-50 transition-colors cursor-pointer ${
                        selected?.id === vendor.id
                          ? "bg-emerald-50 border-l-4 border-emerald-600"
                          : ""
                      }`}
                      key={vendor.id}
                    >
                      <h3 className="font-medium text-emerald-800">
                        {vendor.store_name}
                      </h3>
                      <div className="flex items-center mt-1 text-sm text-gray-500">
                        <User className="h-3.5 w-3.5 mr-1" />
                        {vendor.name}
                      </div>
                      {vendor.phone_number && (
                        <div className="flex items-center mt-1 text-sm text-gray-500">
                          <Phone className="h-3.5 w-3.5 mr-1" />
                          {vendor.phone_number}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  {search ? "No vendors match your search" : "No vendors found"}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {selected ? (
          <Card className="md:col-span-2 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-emerald-800">
                  {selected.store_name}
                </CardTitle>
                <Sheet open={openEdit} onOpenChange={setOpenEdit}>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <Edit2Icon className="h-4 w-4 mr-2" /> Edit Vendor
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="w-[400px] sm:max-w-md overflow-auto">
                    <SheetHeader className="pb-4">
                      <SheetTitle className="text-emerald-800">
                        Edit {selected.store_name}
                      </SheetTitle>
                    </SheetHeader>
                    <AutoForm
                      className="space-y-4"
                      formSchema={vendorSchema}
                      // @ts-ignore
                      values={selected}
                      onSubmit={(values) => {
                        updateVendor(values);
                      }}
                    >
                      <AutoFormSubmit className="w-full bg-[#031274] hover:bg-emerald-700">
                        Update Vendor
                      </AutoFormSubmit>
                    </AutoForm>
                  </SheetContent>
                </Sheet>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
                  <TabsTrigger
                    value="details"
                    className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    Vendor Details
                  </TabsTrigger>
                  <TabsTrigger
                    value="inwards"
                    className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    Inward History
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <h3 className="text-sm font-medium text-gray-500">
                          Contact Information
                        </h3>
                        <div className="bg-gray-50 p-4 rounded-md space-y-3">
                          <div className="flex items-start">
                            <User className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                            <div>
                              <div className="text-sm font-medium">
                                {selected.name}
                              </div>
                              <div className="text-xs text-gray-500">
                                Contact Person
                              </div>
                            </div>
                          </div>

                          {selected.phone_number && (
                            <div className="flex items-start">
                              <Phone className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                              <div>
                                <div className="text-sm font-medium">
                                  {selected.phone_number}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Phone Number
                                </div>
                              </div>
                            </div>
                          )}

                          {selected.email && (
                            <div className="flex items-start">
                              <Mail className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                              <div>
                                <div className="text-sm font-medium">
                                  {selected.email}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Email
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {(selected.address ||
                        selected.city ||
                        selected.state ||
                        selected.pincode) && (
                        <div className="space-y-1">
                          <h3 className="text-sm font-medium text-gray-500">
                            Address
                          </h3>
                          <div className="bg-gray-50 p-4 rounded-md space-y-3">
                            {selected.address && (
                              <div className="flex items-start">
                                <MapPin className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {selected.address}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Street Address
                                  </div>
                                </div>
                              </div>
                            )}

                            {(selected.city ||
                              selected.state ||
                              selected.pincode) && (
                              <div className="flex items-start">
                                <Building className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {[
                                      selected.city,
                                      selected.state,
                                      selected.pincode,
                                    ]
                                      .filter(Boolean)
                                      .join(", ")}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    City, State, Pincode
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {selected.vendor_code && (
                        <div className="space-y-1">
                          <h3 className="text-sm font-medium text-gray-500">
                            Business Information
                          </h3>
                          <div className="bg-gray-50 p-4 rounded-md space-y-3">
                            <div className="flex items-start">
                              <Store className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                              <div>
                                <div className="text-sm font-medium">
                                  {selected.store_name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Store Name
                                </div>
                              </div>
                            </div>

                            {selected.vendor_code && (
                              <div className="flex items-start">
                                <FileText className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {selected.vendor_code}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Vendor Code
                                  </div>
                                </div>
                              </div>
                            )}

                            {selected.gstin && (
                              <div className="flex items-start">
                                <FileText className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {selected.gstin}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    GSTIN
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {(selected.bank_name ||
                        selected.account_number ||
                        selected.ifsc_code ||
                        selected.branch_name) && (
                        <div className="space-y-1">
                          <h3 className="text-sm font-medium text-gray-500">
                            Banking Details
                          </h3>
                          <div className="bg-gray-50 p-4 rounded-md space-y-3">
                            {selected.bank_name && (
                              <div className="flex items-start">
                                <Landmark className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {selected.bank_name}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Bank Name
                                  </div>
                                </div>
                              </div>
                            )}

                            {selected.account_number && (
                              <div className="flex items-start">
                                <CreditCard className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {selected.account_number}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Account Number
                                  </div>
                                </div>
                              </div>
                            )}

                            {(selected.ifsc_code || selected.branch_name) && (
                              <div className="flex items-start">
                                <Landmark className="h-4 w-4 mt-0.5 mr-2 text-emerald-600" />
                                <div>
                                  <div className="text-sm font-medium">
                                    {[selected.ifsc_code, selected.branch_name]
                                      .filter(Boolean)
                                      .join(" - ")}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    IFSC Code - Branch
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="inwards" className="p-0">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-emerald-800 mb-4">
                        Inward History
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <p>
                          Paid: ₹
                          {selected.inwards.reduce((inv, acc: any) => {
                            if (acc.payment_status !== "PAID") {
                              return 0;
                            }
                            return inv + Math.round(acc.totalInwards);
                          }, 0)}
                        </p>
                        <p>
                          Unpaid: ₹
                          {selected.inwards.reduce((inv, acc: any) => {
                            if (acc.payment_status !== "UNPAID") {
                              return 0;
                            }
                            return inv + Math.round(acc.totalInwards);
                          }, 0)}
                        </p>
                        <p>
                          All Inward: ₹
                          {selected.inwards.reduce((inv, acc: any) => {
                            return inv + Math.round(acc.totalInwards);
                          }, 0)}
                        </p>
                      </div>
                    </div>
                    {selected.inwards && selected.inwards.length > 0 ? (
                      <div className="border border-gray-200 rounded-md overflow-hidden">
                        <Table>
                          <TableHeader className="bg-gray-50">
                            <TableRow>
                              <TableHead className="text-emerald-700 font-medium">
                                Date
                              </TableHead>
                              <TableHead className="text-emerald-700 font-medium">
                                Bill No
                              </TableHead>
                              <TableHead className="text-emerald-700 font-medium">
                                Payment Status
                              </TableHead>
                              <TableHead className="text-emerald-700 font-medium text-right">
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selected.inwards
                              .sort(
                                (a, b) =>
                                  // @ts-ignore
                                  new Date(b.date).getTime() -
                                  // @ts-ignore
                                  new Date(a.date).getTime()
                              )
                              .map((inward: Record<string, any>) => {
                                return (
                                  <TableRow
                                    key={inward.id}
                                    className="hover:bg-emerald-50"
                                  >
                                    <TableCell className="font-medium">
                                      {format(
                                        new Date(inward.date),
                                        "dd MMM yyyy"
                                      )}
                                    </TableCell>
                                    <TableCell>{inward.bill_no}</TableCell>
                                    <TableCell>
                                      <Badge
                                        variant={
                                          inward.payment_status === "PAID"
                                            ? "success"
                                            : inward.payment_status ===
                                              "PENDING"
                                            ? "warning"
                                            : "default"
                                        }
                                      >
                                        {inward.payment_status || "N/A"}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <Link
                                        href={`/d/admin/inventory/inward/${inward.id}`}
                                        className={buttonVariants({
                                          variant: "outline",
                                          size: "sm",
                                          className:
                                            "border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800",
                                        })}
                                      >
                                        View Details
                                      </Link>
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center p-8 bg-gray-50 rounded-md border border-gray-200">
                        <p className="text-gray-500">
                          No inward entries found for this vendor
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ) : (
          <Card className="md:col-span-2 shadow-sm">
            <CardContent className="flex items-center justify-center h-[calc(100vh-280px)]">
              <div className="text-center p-8">
                <Store className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">
                  No Vendor Selected
                </h3>
                <p className="text-gray-500 max-w-md">
                  Select a vendor from the list to view their details, or add a
                  new vendor using the "Add Vendor" button.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
