"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { Campus } from "@/lib/dine.enum";
import {
  FoodType,
  type Menu,
  User,
  UserTypes,
} from "@anujs.dev/inventory-types-utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronDown,
  Minus,
  Plus,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

const CreateOrderSchema = z
  .object({
    foodType: z.nativeEnum(FoodType, {
      required_error: "Please select a meal type",
    }),
    description: z.string().optional(),
    deliverAt: z.string().optional(),
    orderDetails: z.record(
      z.nativeEnum(UserTypes),
      z.object({
        items: z
          .array(
            z.object({
              menu: z.string().min(1, "Menu item is required"),
              count: z.number().min(1, "Minimum quantity is 1"),
            })
          )
          .default([]),
      })
    ),
  })
  .superRefine((data, ctx) => {
    const {
      JAINS,
      "DASAS MALE": DASAS_MALE,
      "DASAS FEMALE": DASAS_FEMALE,
      "INDIAN GUESTS": INDIAN_GUESTS,
      "INTERNATIONAL GUESTS": INTERNATIONAL_GUESTS,
      STAFF,
      SANGAMITRAS,
      "MEDIA STAFFS": MEDIA_STAFFS,
      VOLUNTEERS,
    } = data.orderDetails;
    if (
      JAINS?.items.length === 0 &&
      DASAS_MALE?.items.length === 0 &&
      DASAS_FEMALE?.items.length === 0 &&
      INDIAN_GUESTS?.items.length === 0 &&
      INTERNATIONAL_GUESTS?.items.length === 0 &&
      STAFF?.items.length === 0 &&
      SANGAMITRAS?.items.length === 0 &&
      MEDIA_STAFFS?.items.length === 0 &&
      VOLUNTEERS?.items.length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "At least one order is required for either JAINS, DASAS MALE, DASAS FEMALE, INDIAN GUESTS, INTERNATIONAL GUESTS, STAFFS, SANGAMITRAS, MEDIA STAFFS, or VOLUNTEERS",
        path: ["orderDetails"],
      });
    }
  });

type CreateOrderDto = z.infer<typeof CreateOrderSchema>;

export default function PlaceOrderPage() {
  const router = useRouter();
  const { toast } = useToast();

  const { mutate: order, isPending } = useMutation({
    mutationFn: async (createOrderDto: CreateOrderDto) => {
      await client.post("order", createOrderDto);
    },
    onSuccess: () => {
      toast({
        title: "Order Created Successfully",
        className: "bg-green-700 text-white",
        description: "Your order has been placed",
      });
      form.reset();
      router.push("/d/user/dashboard/orders/current");
    },
  });

  const form = useForm<CreateOrderDto>({
    resolver: zodResolver(CreateOrderSchema),
    defaultValues: {
      foodType: undefined,
      orderDetails: {
        JAINS: { items: [] },
        "DASAS MALE": { items: [] },
        "DASAS FEMALE": { items: [] },
        "INDIAN GUESTS": { items: [] },
        "INTERNATIONAL GUESTS": { items: [] },
        STAFF: { items: [] },
        SANGAMITRAS: { items: [] },
        "MEDIA STAFFS": { items: [] },
        VOLUNTEERS: { items: [] },
      },
    },
  });

  // #region Field Arrays
  const {
    fields: jainFields,
    append: appendJain,
    remove: removeJain,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.JAINS.items",
  });

  const {
    fields: maleDasaFields,
    append: appendMaleDasa,
    remove: removeMaleDasa,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.DASAS MALE.items",
  });

  const {
    fields: femaleDasaFields,
    append: appendFemaleDasa,
    remove: removeFemaleDasa,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.DASAS FEMALE.items",
  });

  const {
    fields: indianGuestFields,
    append: appendIndianGuest,
    remove: removeIndianGuest,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.INDIAN GUESTS.items",
  });

  const {
    fields: internationalGuestFields,
    append: appendInternationalGuest,
    remove: removeInternationalGuest,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.INTERNATIONAL GUESTS.items",
  });

  const {
    fields: staffFields,
    append: appendStaff,
    remove: removeStaff,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.STAFF.items",
  });

  const {
    fields: sangamitrasFields,
    append: appendSangamitras,
    remove: removeSangamitras,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.SANGAMITRAS.items",
  });

  const {
    fields: mediaStaffsFields,
    append: appendMediaStaffs,
    remove: removeMediaStaffs,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.MEDIA STAFFS.items",
  });

  const {
    fields: volunteersFields,
    append: appendVolunteers,
    remove: removeVolunteers,
  } = useFieldArray({
    control: form.control,
    name: "orderDetails.VOLUNTEERS.items",
  });
  //#endregion

  const { data: menus, isLoading } = useQuery<Menu[]>({
    queryKey: ["menu"],
    queryFn: async () => {
      const { data } = await client.get("menu/today/user");
      return data;
    },
  });

  // const { data: user, isLoading: isUserLoading } = useQuery<User>({
  //   queryKey: ["user"],
  //   queryFn: async () => {
  //     const { data } = await client.get("auth/me");
  //     return data;
  //   },
  // });

  // useEffect(() => {
  //   if (user) {
  //     switch (
  //       user.userType
  //       // case 'Jains':
  //       //   form.setValue("foodType", Campus.);
  //       //   break;
  //     ) {
  //     }
  //   }
  // }, [user]);

  const onSubmit = (data: CreateOrderDto) => {
    order(data);
  };

  const getAvailableMenus = (
    foodType: FoodType | undefined,
    selectedMenus: string[],
    currentMenuItem?: string
  ) => {
    return menus?.filter(
      (menu) =>
        (!foodType || menu.type.includes(foodType)) &&
        (!selectedMenus.includes(menu.name) || menu.name === currentMenuItem)
    );
  };

  const handleCountChange = (
    index: number,
    userType: UserTypes,
    action: "increment" | "decrement"
  ) => {
    console.log(index, userType, action);
    const path = `orderDetails.${userType}.items.${index}.count`;
    const currentCount = form.getValues(path as any);
    const newCount =
      action === "increment" ? currentCount + 1 : Math.max(1, currentCount - 1);
    form.setValue(path as any, newCount);
    form.trigger(path as any);
  };

  const renderOrderSection = (
    userType: UserTypes,
    fields: any[],
    append: any,
    remove: any
  ) => {
    const selectedMenus = fields.map((field) => field.menu);
    const foodType = form.watch("foodType");

    return (
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-medium text-emerald-800 flex items-center flex-wrap">
            {userType} Orders
            {fields.length > 0 && (
              <Badge className="ml-2 bg-emerald-100 text-emerald-800 border-emerald-200">
                {fields.length} {fields.length === 1 ? "item" : "items"}
              </Badge>
            )}
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ menu: "", count: 1 })}
            disabled={!getAvailableMenus(foodType, selectedMenus)?.length}
            className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 whitespace-nowrap"
          >
            <Plus className="mr-1 h-4 w-4" /> Add Item
          </Button>
        </div>

        {fields.length === 0 ? (
          <div className="text-center py-4 bg-gray-50 rounded-md border border-gray-200">
            <p className="text-sm text-gray-500">
              No items added yet. Click "Add Item" to begin.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {fields.map((field, index) => {
              const currentMenu = field.menu;
              const availableMenus = getAvailableMenus(
                foodType,
                selectedMenus,
                currentMenu
              );

              return (
                <div
                  key={field.id}
                  className="flex flex-col gap-3 border border-gray-200 p-3 rounded-md bg-gray-50"
                >
                  <FormField
                    control={form.control}
                    name={`orderDetails.${userType}.items.${index}.menu`}
                    render={({ field }) => (
                      <FormItem className="flex-1 mb-0">
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="text-wrap border-gray-200 focus:ring-emerald-500 whitespace-normal h-auto py-2 min-h-10">
                            <SelectValue
                              placeholder="Select item"
                              className="text-sm line-clamp-2"
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {availableMenus?.map((menu) => (
                              <SelectItem
                                className="text-sm py-2.5 whitespace-normal"
                                key={menu.name}
                                value={menu.name}
                              >
                                {menu.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleCountChange(index, userType, "decrement")
                        }
                        className="border-gray-200 text-emerald-700 hover:bg-emerald-50 h-9 w-9 p-0"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        {...form.register(
                          `orderDetails.${userType}.items.${index}.count`,
                          { valueAsNumber: true }
                        )}
                        className="w-16 text-center border-gray-200 focus:ring-emerald-500"
                        min={1}
                        type="number"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleCountChange(index, userType, "increment")
                        }
                        className="border-gray-200 text-emerald-700 hover:bg-emerald-50 h-9 w-9 p-0"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto">
      <h1 className="text-xl sm:text-2xl font-bold text-emerald-800 mb-4 sm:mb-6">
        Place New Order
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-3 sm:py-4">
              <CardTitle className="text-base sm:text-lg font-semibold text-emerald-800">
                Order Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-6">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4 sm:space-y-6"
                >
                  <FormField
                    control={form.control}
                    name="foodType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Meal Type
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="w-full border-gray-200 focus:ring-emerald-500">
                            <SelectValue placeholder="Select meal type" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.values(FoodType).map((type) => (
                              <SelectItem key={type} value={type}>
                                {type.charAt(0) + type.slice(1).toLowerCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="deliverAt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Dine In{" "}
                          <span className="text-xs text-gray-500">
                            (optional)
                          </span>
                        </FormLabel>
                        <Select
                          disabled={!form.getValues("foodType")}
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="w-full border-gray-200 focus:ring-emerald-500">
                            <SelectValue placeholder="Select Dine In Location" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.values(Campus).map((type) => (
                              <SelectItem key={type} value={type}>
                                {type.charAt(0) + type.slice(1).toLowerCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {form.watch("foodType") && (
                    <>
                      <div className="space-y-6 pt-2 border-t border-gray-100">
                        <div className="space-y-4">
                          {/* Mobile accordion-style sections */}
                          <div className="md:hidden space-y-4">
                            {[
                              {
                                type: UserTypes.JAINS,
                                fields: jainFields,
                                append: appendJain,
                                remove: removeJain,
                              },
                              {
                                type: UserTypes.DASAS_MALE,
                                fields: maleDasaFields,
                                append: appendMaleDasa,
                                remove: removeMaleDasa,
                              },
                              {
                                type: UserTypes.DASAS_FEMALE,
                                fields: femaleDasaFields,
                                append: appendFemaleDasa,
                                remove: removeFemaleDasa,
                              },
                              {
                                type: UserTypes.INDIAN_GUESTS,
                                fields: indianGuestFields,
                                append: appendIndianGuest,
                                remove: removeIndianGuest,
                              },
                              {
                                type: UserTypes.INTERNATIONAL_GUESTS,
                                fields: internationalGuestFields,
                                append: appendInternationalGuest,
                                remove: removeInternationalGuest,
                              },
                              {
                                type: UserTypes.STAFF,
                                fields: staffFields,
                                append: appendStaff,
                                remove: removeStaff,
                              },
                              {
                                type: UserTypes.SANGAMITRAS,
                                fields: sangamitrasFields,
                                append: appendSangamitras,
                                remove: removeSangamitras,
                              },
                              {
                                type: UserTypes.MEDIA_STAFFS,
                                fields: mediaStaffsFields,
                                append: appendMediaStaffs,
                                remove: removeMediaStaffs,
                              },
                              {
                                type: UserTypes.VOLUNTEERS,
                                fields: volunteersFields,
                                append: appendVolunteers,
                                remove: removeVolunteers,
                              },
                            ].map((section, idx) => (
                              <details
                                key={idx}
                                className="group border rounded-md overflow-hidden"
                              >
                                <summary className="flex justify-between items-center p-3 bg-gray-50 cursor-pointer list-none font-medium">
                                  <div className="font-medium text-emerald-800 flex items-center gap-2 flex-wrap">
                                    <span>{section.type} Orders</span>
                                    {section.fields.length > 0 && (
                                      <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                        {section.fields.length}{" "}
                                        {section.fields.length === 1
                                          ? "item"
                                          : "items"}
                                      </Badge>
                                    )}
                                  </div>
                                  <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 flex-shrink-0" />
                                </summary>
                                <div className="p-3 border-t border-gray-100">
                                  {renderOrderSection(
                                    section.type,
                                    section.fields,
                                    section.append,
                                    section.remove
                                  )}
                                </div>
                              </details>
                            ))}
                          </div>

                          {/* Desktop full sections */}
                          <div className="hidden md:block space-y-6">
                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.JAINS,
                                jainFields,
                                appendJain,
                                removeJain
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.DASAS_MALE,
                                maleDasaFields,
                                appendMaleDasa,
                                removeMaleDasa
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.DASAS_FEMALE,
                                femaleDasaFields,
                                appendFemaleDasa,
                                removeFemaleDasa
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.INDIAN_GUESTS,
                                indianGuestFields,
                                appendIndianGuest,
                                removeIndianGuest
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.INTERNATIONAL_GUESTS,
                                internationalGuestFields,
                                appendInternationalGuest,
                                removeInternationalGuest
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.STAFF,
                                staffFields,
                                appendStaff,
                                removeStaff
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.SANGAMITRAS,
                                sangamitrasFields,
                                appendSangamitras,
                                removeSangamitras
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.MEDIA_STAFFS,
                                mediaStaffsFields,
                                appendMediaStaffs,
                                removeMediaStaffs
                              )}
                            </div>

                            <div className="space-y-6 pt-2 border-t border-gray-100">
                              {renderOrderSection(
                                UserTypes.VOLUNTEERS,
                                volunteersFields,
                                appendVolunteers,
                                removeVolunteers
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {form.formState.errors.orderDetails && (
                        <div className="bg-red-50 p-3 rounded-md border border-red-200 flex items-start">
                          <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-red-700">
                            {form.formState.errors.orderDetails.message}
                          </p>
                        </div>
                      )}

                      <Button
                        type="submit"
                        className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700"
                        disabled={!form.formState.isValid || isPending}
                      >
                        {isPending ? "Placing Order..." : "Place Order"}
                      </Button>
                    </>
                  )}
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-3 sm:py-4">
              <CardTitle className="text-base sm:text-lg font-semibold text-emerald-800">
                Today's Menu
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="w-[40px] text-emerald-700 font-medium">
                      #
                    </TableHead>
                    <TableHead className="text-emerald-700 font-medium">
                      Item Name
                    </TableHead>
                    <TableHead className="text-emerald-700 font-medium">
                      Type
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array(3)
                      .fill(0)
                      .map((_, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <Skeleton className="h-4 w-4" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-full" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-20" />
                          </TableCell>
                        </TableRow>
                      ))
                  ) : menus?.length ? (
                    menus.map((menu, index) => (
                      <TableRow key={menu.id} className="hover:bg-emerald-50">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium text-emerald-700 max-w-[200px] sm:max-w-none break-words">
                          {menu.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {menu.type.map((type) => (
                              <Badge
                                key={type}
                                className="bg-amber-100 text-amber-800 border-amber-200 text-xs whitespace-nowrap"
                              >
                                {type.charAt(0) + type.slice(1).toLowerCase()}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <div className="flex flex-col items-center text-gray-500">
                          <UtensilsCrossed className="h-8 w-8 text-gray-300 mb-2" />
                          <p>No menu available today</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
