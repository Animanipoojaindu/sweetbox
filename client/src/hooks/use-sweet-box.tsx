import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Box, Sweet, SelectedSweet } from "@shared/schema";

export function useSweetBox() {
  const [selectedBoxId, setSelectedBoxId] = useState<string>("");
  const [selectedSweets, setSelectedSweets] = useState<Record<string, SelectedSweet>>({});

  // Fetch boxes and sweets
  const { data: boxes } = useQuery<Box[]>({
    queryKey: ['/api/boxes'],
  });

  const { data: sweets } = useQuery<Sweet[]>({
    queryKey: ['/api/sweets'],
  });

  const selectedBox = boxes?.find(box => box.id === selectedBoxId);

  const setSelectedBox = (boxId: string) => {
    setSelectedBoxId(boxId);
  };

  const addSweet = (sweetId: string, quantity: number, unit: 'piece' | 'weight') => {
    const sweet = sweets?.find(s => s.id === sweetId);
    if (!sweet) return;

    const price = unit === 'piece' ? 
      quantity * parseFloat(sweet.pricePerPiece) : 
      quantity * parseFloat(sweet.pricePerWeight);
    
    const weight = unit === 'piece' ?
      quantity * sweet.weightPerPiece :
      quantity * 100; // 100g units

    setSelectedSweets(prev => ({
      ...prev,
      [sweetId]: {
        sweetId,
        quantity,
        unit,
        price,
        weight,
      }
    }));
  };

  const removeSweet = (sweetId: string) => {
    setSelectedSweets(prev => {
      const newSweets = { ...prev };
      delete newSweets[sweetId];
      return newSweets;
    });
  };

  const updateSweetQuantity = (sweetId: string, quantity: number) => {
    const sweet = sweets?.find(s => s.id === sweetId);
    const selectedSweet = selectedSweets[sweetId];
    if (!sweet || !selectedSweet) return;

    if (quantity <= 0) {
      removeSweet(sweetId);
      return;
    }

    const price = selectedSweet.unit === 'piece' ? 
      quantity * parseFloat(sweet.pricePerPiece) : 
      quantity * parseFloat(sweet.pricePerWeight);
    
    const weight = selectedSweet.unit === 'piece' ?
      quantity * sweet.weightPerPiece :
      quantity * 100;

    setSelectedSweets(prev => ({
      ...prev,
      [sweetId]: {
        ...selectedSweet,
        quantity,
        price,
        weight,
      }
    }));
  };

  const updateSweetUnit = (sweetId: string, unit: 'piece' | 'weight') => {
    const sweet = sweets?.find(s => s.id === sweetId);
    const selectedSweet = selectedSweets[sweetId];
    if (!sweet || !selectedSweet) return;

    const price = unit === 'piece' ? 
      selectedSweet.quantity * parseFloat(sweet.pricePerPiece) : 
      selectedSweet.quantity * parseFloat(sweet.pricePerWeight);
    
    const weight = unit === 'piece' ?
      selectedSweet.quantity * sweet.weightPerPiece :
      selectedSweet.quantity * 100;

    setSelectedSweets(prev => ({
      ...prev,
      [sweetId]: {
        ...selectedSweet,
        unit,
        price,
        weight,
      }
    }));
  };

  const getTotalPrice = () => {
    const boxPrice = selectedBox ? parseFloat(selectedBox.price) : 0;
    const sweetsPrice = Object.values(selectedSweets).reduce((total, sweet) => total + sweet.price, 0);
    return boxPrice + sweetsPrice;
  };

  const getTotalWeight = () => {
    return Object.values(selectedSweets).reduce((total, sweet) => total + sweet.weight, 0);
  };

  const getCapacityPercentage = () => {
    if (!selectedBox) return 0;
    return (getTotalWeight() / selectedBox.capacity) * 100;
  };

  return {
    selectedBox,
    selectedSweets,
    boxes,
    sweets,
    setSelectedBox,
    addSweet,
    removeSweet,
    updateSweetQuantity,
    updateSweetUnit,
    getTotalPrice,
    getTotalWeight,
    getCapacityPercentage,
  };
}
