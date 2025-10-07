import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, RefreshCw, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Box, SelectedSweet } from "@shared/schema";

interface ReviewSectionProps {
  selectedBox: Box;
  selectedSweets: Record<string, SelectedSweet>;
  totalPrice: number;
  totalWeight: number;
  onBackToSweets: () => void;
}

export function ReviewSection({
  selectedBox,
  selectedSweets,
  totalPrice,
  totalWeight,
  onBackToSweets
}: ReviewSectionProps) {
  const [aiDescription, setAiDescription] = useState<string>("");
  const { toast } = useToast();

  const boxPrice = parseFloat(selectedBox.price);
  const sweetsPrice = totalPrice - boxPrice;
  const gst = totalPrice * 0.05;
  const finalTotal = totalPrice + gst;
  const itemCount = Object.keys(selectedSweets).length;

  const descriptionMutation = useMutation({
    mutationFn: async () => {
      const selectedSweetsList = Object.entries(selectedSweets).map(([id, sweet]) => ({
        name: sweet.sweetId,
        quantity: sweet.quantity,
        unit: sweet.unit,
        category: 'traditional', // This would come from the sweet data
        description: 'Premium quality sweet',
      }));

      const response = await apiRequest('POST', '/api/ai/description', {
        boxName: selectedBox.name,
        boxCapacity: selectedBox.capacity,
        boxSections: selectedBox.sections,
        selectedSweets: selectedSweetsList,
        totalWeight,
        totalPrice: finalTotal,
      });

      return response.json();
    },
    onSuccess: (data) => {
      setAiDescription(data.description);
      toast({
        title: "Description Generated!",
        description: "AI has created a personalized product description for your sweet box.",
      });
    },
    onError: () => {
      setAiDescription("A carefully curated selection of premium Indian sweets, thoughtfully arranged in an elegant gift box perfect for celebrations or gifting.");
      toast({
        title: "Using default description",
        description: "AI service is temporarily unavailable.",
        variant: "destructive",
      });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      const customBoxData = {
        boxId: selectedBox.id,
        selectedSweets: Object.entries(selectedSweets).map(([id, sweet]) => ({
          sweetId: id,
          quantity: sweet.quantity,
          unit: sweet.unit,
          price: sweet.price,
          weight: sweet.weight,
        })),
        totalPrice: finalTotal,
        totalWeight,
        aiDescription,
      };

      const response = await apiRequest('POST', '/api/custom-boxes', customBoxData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success! 🎉",
        description: "Your custom sweet box has been added to cart!",
      });
      
      // Update cart counter
      setTimeout(() => {
        const cartBadge = document.querySelector('[data-testid="cart-button"] span');
        if (cartBadge) {
          cartBadge.textContent = '1';
        }
      }, 500);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Auto-generate description on component mount
  useState(() => {
    if (!aiDescription) {
      descriptionMutation.mutate();
    }
  });

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="font-display text-3xl font-bold text-foreground mb-6">Review Your Custom Box</h2>
      
      {/* Custom Box Preview */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start space-x-6 mb-6">
            <div className="w-1/3">
              <img 
                src={selectedBox.imageUrl || 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400'} 
                alt="Custom Sweet Box Preview" 
                className="w-full rounded-lg shadow-lg" 
              />
            </div>
            <div className="flex-1">
              <h3 className="font-display text-2xl font-bold text-foreground mb-2" data-testid="review-title">
                Custom {selectedBox.name}
              </h3>
              <p className="text-muted-foreground mb-4" data-testid="review-description">
                {aiDescription || "A carefully curated selection of premium Indian sweets in a beautifully packaged box."}
              </p>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Box Type</p>
                  <p className="font-semibold text-foreground" data-testid="review-box-type">{selectedBox.name}</p>
                </div>
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Total Weight</p>
                  <p className="font-semibold text-foreground" data-testid="review-weight">{totalWeight}g</p>
                </div>
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Items</p>
                  <p className="font-semibold text-foreground" data-testid="review-items">{itemCount}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Items Breakdown */}
          <div className="border-t border-border pt-4">
            <h4 className="font-semibold text-foreground mb-3">Box Contents</h4>
            <div className="space-y-2 mb-4" data-testid="review-items-list">
              {Object.entries(selectedSweets).map(([id, sweet]) => {
                const unitText = sweet.unit === 'piece' ? 
                  `${sweet.quantity} pieces` : 
                  `${sweet.quantity * 100}g`;
                
                return (
                  <div key={id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <span className="font-medium text-foreground">{sweet.sweetId}</span>
                      <span className="text-sm text-muted-foreground ml-2">({unitText})</span>
                    </div>
                    <span className="font-semibold text-foreground">₹{sweet.price}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Price Summary */}
          <div className="border-t border-border pt-4 bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground">Box</span>
              <span className="font-medium" data-testid="review-box-price">₹{boxPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground">Sweets</span>
              <span className="font-medium" data-testid="review-sweets-price">₹{sweetsPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground">GST (5%)</span>
              <span className="font-medium" data-testid="review-gst">₹{gst.toFixed(2)}</span>
            </div>
            <div className="border-t border-border pt-2 mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-foreground">Total Amount</span>
              <span className="text-2xl font-bold text-primary" data-testid="review-total">₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI-Generated Description Section */}
      <div className="bg-gradient-to-br from-secondary/10 to-primary/10 border border-secondary/30 rounded-lg p-6 mb-6">
        <div className="flex items-start space-x-3 mb-4">
          <div className="ai-badge w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
            <Wand2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-1">AI-Generated Product Description</h4>
            <p className="text-sm text-muted-foreground">Personalized description for your custom sweet box</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-4" data-testid="ai-description">
            {descriptionMutation.isPending ? (
              <div className="flex items-center text-muted-foreground">
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                <span>Loading personalized description...</span>
              </div>
            ) : (
              <p className="text-foreground leading-relaxed">
                {aiDescription || "A carefully curated selection of premium Indian sweets."}
              </p>
            )}
          </CardContent>
        </Card>
        <Button 
          variant="ghost" 
          size="sm" 
          className="mt-4 text-secondary hover:text-secondary/80"
          onClick={() => descriptionMutation.mutate()}
          disabled={descriptionMutation.isPending}
          data-testid="regenerate-description"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${descriptionMutation.isPending ? 'animate-spin' : ''}`} />
          Regenerate Description
        </Button>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        <Button 
          size="lg" 
          className="flex-1 text-lg py-4"
          onClick={() => addToCartMutation.mutate()}
          disabled={addToCartMutation.isPending}
          data-testid="add-to-cart"
        >
          <ShoppingCart className="w-5 h-5 mr-2" />
          {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
        </Button>
        <Button variant="outline" size="lg" className="px-8 py-4" onClick={onBackToSweets} data-testid="edit-sweets">
          Edit Sweets
        </Button>
      </div>
    </div>
  );
}
