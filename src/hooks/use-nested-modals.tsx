import { useState } from "react";

export const useNestedModals = () => {
  const [isNestedOpen, setIsNestedOpen] = useState(false);

  const toggleNestedModal = (state?: boolean) =>
    setIsNestedOpen((prev) => (state !== undefined ? state : !prev));

  const handleInteractOutside = (e: Event) => {
    if (isNestedOpen) {
      e.preventDefault();
    }
  };

  return {
    isNestedOpen,
    toggleNestedModal,
    handleInteractOutside,
  };
};
