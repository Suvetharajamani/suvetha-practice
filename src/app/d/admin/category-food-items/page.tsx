"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/client";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Plus, RefreshCw, Trash2, Pencil } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Types
interface Category {
  id: string;
  name: string;
  food_items: FoodItem[];
  created_at: string;
  updated_at: string;
}

interface FoodItem {
  id: string;
  name: string;
  category: Category;
  created_at: string;
  updated_at: string;
}

// Schemas
const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
});

const createFoodItemSchema = z.object({
  name: z.string().min(1, "Food item name is required"),
  categoryId: z.string().min(1, "Category is required"),
  unit: z.string().optional(),
});

type CreateCategorySchema = z.infer<typeof createCategorySchema>;
type CreateFoodItemSchema = z.infer<typeof createFoodItemSchema>;

export default function FoodManagementPage() {
  const [activeTab, setActiveTab] = useState("categories");
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [foodItemDialogOpen, setFoodItemDialogOpen] = useState(false);
  const [editCategoryDialogOpen, setEditCategoryDialogOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [editFoodItemDialogOpen, setEditFoodItemDialogOpen] = useState(false);
  const [currentFoodItem, setCurrentFoodItem] = useState<FoodItem | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Category form
  const categoryForm = useForm<CreateCategorySchema>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: "",
    },
  });

  // Food item form
  const foodItemForm = useForm<CreateFoodItemSchema>({
    resolver: zodResolver(createFoodItemSchema),
    defaultValues: {
      name: "",
      categoryId: "",
      unit: "",
    },
  });

  // Add this edit category form
  const editCategoryForm = useForm<CreateCategorySchema>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: "",
    },
  });

  // Add this useEffect to update the form when currentCategory changes
  useEffect(() => {
    if (currentCategory) {
      editCategoryForm.setValue("name", currentCategory.name);
    }
  }, [currentCategory, editCategoryForm]);

  // Edit food item form
  const editFoodItemForm = useForm<CreateFoodItemSchema>({
    resolver: zodResolver(createFoodItemSchema),
    defaultValues: {
      name: "",
      categoryId: "",
    },
  });

  // Add this useEffect to update the form when currentFoodItem changes
  useEffect(() => {
    if (currentFoodItem) {
      editFoodItemForm.setValue("name", currentFoodItem.name);
      editFoodItemForm.setValue(
        "categoryId",
        currentFoodItem.category?.id || ""
      );
    }
  }, [currentFoodItem, editFoodItemForm]);

  // Fetch categories
  const {
    data: categories,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await client.get("category?relations=true");
      return data as Category[];
    },
  });

  // Fetch food items
  const {
    data: foodItems,
    isLoading: isFoodItemsLoading,
    isError: isFoodItemsError,
    refetch: refetchFoodItems,
  } = useQuery({
    queryKey: ["foodItems"],
    queryFn: async () => {
      const { data } = await client.get("food-item?relations=true");
      return data as FoodItem[];
    },
  });

  // Create category mutation
  const { mutate: createCategory, isPending: isCreatingCategory } = useMutation(
    {
      mutationFn: async (values: CreateCategorySchema) => {
        return client.post("category", values);
      },
      onSuccess: () => {
        toast({
          title: "Category created successfully",
          className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        setCategoryDialogOpen(false);
        categoryForm.reset();
      },
      onError: () => {
        toast({
          title: "Failed to create category",
          description: "Please check your input and try again",
          variant: "destructive",
        });
      },
    }
  );

  // Create food item mutation
  const { mutate: createFoodItem, isPending: isCreatingFoodItem } = useMutation(
    {
      mutationFn: async (values: CreateFoodItemSchema) => {
        return client.post("food-item", {
          name: values.name,
          category: values.categoryId,
          unit: values.unit,
        });
      },
      onSuccess: () => {
        toast({
          title: "Food item created successfully",
          className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        });
        queryClient.invalidateQueries({ queryKey: ["foodItems"] });
        setFoodItemDialogOpen(false);
        foodItemForm.reset();
      },
      onError: () => {
        toast({
          title: "Failed to create food item",
          description: "Please check your input and try again",
          variant: "destructive",
        });
      },
    }
  );

  // Delete category mutation
  const { mutate: deleteCategory } = useMutation({
    mutationFn: async (id: string) => {
      return client.delete(`category/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Category deleted successfully",
        className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["foodItems"] });
    },
    onError: () => {
      toast({
        title: "Failed to delete category",
        description: "This category may have food items associated with it",
        variant: "destructive",
      });
    },
  });

  // Delete food item mutation
  const { mutate: deleteFoodItem } = useMutation({
    mutationFn: async (id: string) => {
      return client.delete(`food-item/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Food item deleted successfully",
        className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
      queryClient.invalidateQueries({ queryKey: ["foodItems"] });
    },
    onError: () => {
      toast({
        title: "Failed to delete food item",
        variant: "destructive",
      });
    },
  });

  // Add this mutation after the other mutations
  const { mutate: updateCategory, isPending: isUpdatingCategory } = useMutation(
    {
      mutationFn: async ({ id, name }: { id: string; name: string }) => {
        return client.patch(`category/${id}`, { name });
      },
      onSuccess: () => {
        toast({
          title: "Category updated successfully",
          className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        setEditCategoryDialogOpen(false);
        setCurrentCategory(null);
        editCategoryForm.reset();
      },
      onError: () => {
        toast({
          title: "Failed to update category",
          description: "Please check your input and try again",
          variant: "destructive",
        });
      },
    }
  );

  // Add this mutation for updating food items
  const { mutate: updateFoodItem, isPending: isUpdatingFoodItem } = useMutation(
    {
      mutationFn: async ({
        id,
        name,
        categoryId,
      }: {
        id: string;
        name: string;
        categoryId: string;
      }) => {
        return client.patch(`food-item/${id}`, { name, category: categoryId });
      },
      onSuccess: () => {
        toast({
          title: "Food item updated successfully",
          className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        });
        queryClient.invalidateQueries({ queryKey: ["foodItems"] });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        setEditFoodItemDialogOpen(false);
        setCurrentFoodItem(null);
        editFoodItemForm.reset();
      },
      onError: () => {
        toast({
          title: "Failed to update food item",
          description: "Please check your input and try again",
          variant: "destructive",
        });
      },
    }
  );

  function onSubmitCategory(values: CreateCategorySchema) {
    createCategory(values);
  }

  function onSubmitFoodItem(values: CreateFoodItemSchema) {
    createFoodItem(values);
  }

  // Add this function to handle edit form submission
  function onSubmitEditCategory(values: CreateCategorySchema) {
    if (currentCategory) {
      updateCategory({ id: currentCategory.id, name: values.name });
    }
  }

  // Add this function to handle edit food item form submission
  function onSubmitEditFoodItem(values: CreateFoodItemSchema) {
    if (currentFoodItem) {
      updateFoodItem({
        id: currentFoodItem.id,
        name: values.name,
        categoryId: values.categoryId,
      });
    }
  }

  const isLoading = isCategoriesLoading || isFoodItemsLoading;
  const isError = isCategoriesError || isFoodItemsError;

  if (isLoading) {
    return (
      <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-[200px]" />
          <Skeleton className="h-10 w-[120px]" />
        </div>
        <Tabs defaultValue="categories">
          <TabsList className="w-full justify-start">
            <Skeleton className="h-10 w-[100px] rounded-md" />
            <Skeleton className="h-10 w-[100px] rounded-md ml-1" />
          </TabsList>
          <div className="mt-6">
            <Skeleton className="h-6 w-[150px] mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[180px] rounded-lg" />
              ))}
            </div>
          </div>
        </Tabs>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-3 sm:p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-1">
          Food Management
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Manage food categories and items
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-700 font-medium mb-2">Failed to load data</p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the food management information
          </p>
          <div className="flex justify-center gap-3">
            <Button
              onClick={() => {
                refetchCategories();
                refetchFoodItems();
              }}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Food Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage food categories and items
          </p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Dialog
            open={categoryDialogOpen}
            onOpenChange={setCategoryDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 sm:flex-auto">
                <Plus className="mr-2 h-4 w-4" /> Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-emerald-800">
                  Add New Category
                </DialogTitle>
              </DialogHeader>
              <Form {...categoryForm}>
                <form
                  onSubmit={categoryForm.handleSubmit(onSubmitCategory)}
                  className="space-y-4"
                >
                  <FormField
                    control={categoryForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Category Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="border-gray-200 focus:ring-emerald-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isCreatingCategory}
                  >
                    {isCreatingCategory ? "Creating..." : "Add Category"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={foodItemDialogOpen}
            onOpenChange={setFoodItemDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 sm:flex-auto">
                <Plus className="mr-2 h-4 w-4" /> Add Food Item
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-emerald-800">
                  Add New Food Item
                </DialogTitle>
              </DialogHeader>
              <Form {...foodItemForm}>
                <form
                  onSubmit={foodItemForm.handleSubmit(onSubmitFoodItem)}
                  className="space-y-4"
                >
                  <FormField
                    control={foodItemForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Food Item Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="border-gray-200 focus:ring-emerald-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={foodItemForm.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">Unit</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="border-gray-200 focus:ring-[#272f6f] ">
                            <SelectValue placeholder="Unit" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="kg">kg</SelectItem>
                            <SelectItem value="g">g</SelectItem>
                            <SelectItem value="pcs">pcs</SelectItem>
                            <SelectItem value="box">box</SelectItem>
                            <SelectItem value="bag">bag</SelectItem>
                            <SelectItem value="no">no</SelectItem>
                            <SelectItem value="nos">nos</SelectItem>
                            <SelectItem value="packet">packet</SelectItem>
                            <SelectItem value="dozen">dozen</SelectItem>{" "}
                            <SelectItem value="ltrs">ltrs</SelectItem>
                            <SelectItem value="mtrs">mtrs</SelectItem>
                            <SelectItem value="tin">tin</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={foodItemForm.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Category
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="border-gray-200 focus:ring-emerald-500">
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isCreatingFoodItem}
                  >
                    {isCreatingFoodItem ? "Creating..." : "Add Food Item"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={editCategoryDialogOpen}
            onOpenChange={setEditCategoryDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="hidden">Edit Category</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-emerald-800">
                  Edit Category
                </DialogTitle>
              </DialogHeader>
              <Form {...editCategoryForm}>
                <form
                  onSubmit={editCategoryForm.handleSubmit(onSubmitEditCategory)}
                  className="space-y-4"
                >
                  <FormField
                    control={editCategoryForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Category Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="border-gray-200 focus:ring-emerald-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isUpdatingCategory}
                  >
                    {isUpdatingCategory ? "Updating..." : "Update Category"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={editFoodItemDialogOpen}
            onOpenChange={setEditFoodItemDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="hidden">Edit Food Item</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-emerald-800">
                  Edit Food Item
                </DialogTitle>
              </DialogHeader>
              <Form {...editFoodItemForm}>
                <form
                  onSubmit={editFoodItemForm.handleSubmit(onSubmitEditFoodItem)}
                  className="space-y-4"
                >
                  <FormField
                    control={editFoodItemForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Food Item Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="border-gray-200 focus:ring-emerald-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editFoodItemForm.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-emerald-700">
                          Category
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="border-gray-200 focus:ring-emerald-500">
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isUpdatingFoodItem}
                  >
                    {isUpdatingFoodItem ? "Updating..." : "Update Food Item"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0">
          <TabsTrigger
            value="categories"
            className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Categories
          </TabsTrigger>
          <TabsTrigger
            value="foodItems"
            className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Food Items
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories?.length === 0 ? (
              <div className="col-span-full bg-amber-50 border border-amber-200 rounded-md p-6 text-center">
                <p className="text-amber-700 font-medium mb-2">
                  No Categories Found
                </p>
                <p className="text-sm text-amber-600 mb-4">
                  Create your first category to get started
                </p>
                <Button
                  onClick={() => setCategoryDialogOpen(true)}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add First Category
                </Button>
              </div>
            ) : (
              categories?.map((category) => (
                <Card
                  key={category.id}
                  className="border-gray-200 shadow-sm overflow-hidden"
                >
                  <CardHeader className="bg-emerald-50 border-b border-gray-200 p-4">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg font-semibold text-emerald-800 truncate">
                        {category.name}
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={() => {
                            setCurrentCategory(category);
                            setEditCategoryDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => deleteCategory(category.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </div>
                    <CardDescription className="text-emerald-600">
                      {category.food_items?.length || 0} items
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 h-[120px] overflow-y-auto">
                    {category.food_items && category.food_items.length > 0 ? (
                      <ul className="space-y-2">
                        {category.food_items.map((item) => (
                          <li
                            key={item.id}
                            className="text-sm text-gray-700 flex items-center gap-2 bg-gray-50 p-2 rounded-md"
                          >
                            <span className="truncate flex-1">{item.name}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 text-sm">
                        <p>No food items in this category</p>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="bg-gray-50 border-t border-gray-200 p-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      onClick={() => {
                        setActiveTab("foodItems");
                        foodItemForm.setValue("categoryId", category.id);
                        setFoodItemDialogOpen(true);
                      }}
                    >
                      <Plus className="mr-2 h-3 w-3" /> Add Item to Category
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="foodItems" className="space-y-6">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-semibold text-emerald-800">
                  All Food Items
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchFoodItems()}
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <RefreshCw className="mr-2 h-4 w-4" /> Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {foodItems?.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-amber-700 font-medium mb-2">
                    No Food Items Found
                  </p>
                  <p className="text-sm text-amber-600 mb-4">
                    Create your first food item to get started
                  </p>
                  <Button
                    onClick={() => setFoodItemDialogOpen(true)}
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add First Food Item
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {foodItems?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800">
                          {item.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          Category:{" "}
                          <Badge
                            variant="outline"
                            className="bg-emerald-50 text-emerald-700 border-emerald-200"
                          >
                            {item.category?.name || "Uncategorized"}
                          </Badge>
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={() => {
                            setCurrentFoodItem(item);
                            setEditFoodItemDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => deleteFoodItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
