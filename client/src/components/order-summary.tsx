import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle } from "lucide-react";
import type { Box, SelectedSweet } from "@shared/schema";

interface OrderSummaryProps {
  selectedBox: Box;
  selectedSweets: Record<string, SelectedSweet>;
  totalPrice: number;
  totalWeight: number;
  capacityPercentage: number;
  onProceedToReview: () => void;
  onBackToBoxes: () => void;
}

export function OrderSummary({
  selectedBox,
  selectedSweets,
  totalPrice,
  totalWeight,
  capacityPercentage,
  onProceedToReview,
  onBackToBoxes
}: OrderSummaryProps) {
  const boxPrice = parseFloat(selectedBox.price);
  const sweetsPrice = totalPrice - boxPrice;
  const gst = totalPrice * 0.05;
  const finalTotal = totalPrice + gst;

  const sweetCount = Object.keys(selectedSweets).length;
  const canProceed = sweetCount > 0 && capacityPercentage <= 100;

  const getCapacityMessage = () => {
    if (capacityPercentage >= 100) {
      return "Box is full! Please reduce quantity.";
    } else if (capacityPercentage >= 80) {
      return `Almost full! ${selectedBox.capacity - totalWeight}g remaining`;
    } else {
      return `${selectedBox.capacity - totalWeight}g remaining`;
    }
  };

  const getCapacityColor = () => {
    if (capacityPercentage >= 100) return "bg-destructive";
    if (capacityPercentage >= 80) return "bg-accent";
    return "bg-gradient-to-r from-primary to-secondary";
  };

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-display text-xl">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Selected Box Info */}
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">{selectedBox.name}</span>
            <span className="text-sm font-bold text-primary" data-testid="summary-box-price">₹{selectedBox.price}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Capacity: {selectedBox.capacity}g</span>
            <span>Sections: {selectedBox.sections}</span>
          </div>
        </div>

        {/* Capacity Meter */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Box Capacity</span>
            <span className="text-sm font-bold" data-testid="capacity-text">
              {totalWeight}g / {selectedBox.capacity}g
            </span>
          </div>
          <Progress value={Math.min(capacityPercentage, 100)} className="h-3" />
          <div className="flex items-center mt-1">
            {capacityPercentage >= 100 && (
              <AlertTriangle className="w-4 h-4 text-destructive mr-1" />
            )}
            <p className={`text-xs mt-1 ${
              capacityPercentage >= 100 ? 'text-destructive font-semibold' :
              capacityPercentage >= 80 ? 'text-accent' : 'text-muted-foreground'
            }`} data-testid="capacity-message">
              {getCapacityMessage()}
            </p>
          </div>
        </div>

        {/* Selected Sweets List */}
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-3">Selected Sweets</h4>
          <div className="space-y-2" data-testid="selected-sweets-list">
            {sweetCount === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No sweets selected yet</p>
            ) : (
              Object.entries(selectedSweets).map(([id, sweet]) => {
                const unitText = sweet.unit === 'piece' ? 
                  `${sweet.quantity} pcs` : 
                  `${sweet.quantity * 100}g`;
                
                return (
                  <div key={id} className="flex items-center justify-between text-sm">
                    <div className="flex-1">
                      <span className="font-medium text-foreground">{sweet.sweetId}</span>
                      <span className="text-muted-foreground ml-2">{unitText}</span>
                    </div>
                    <span className="font-semibold text-foreground">₹{sweet.price}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Box Price</span>
            <span className="text-sm font-medium" data-testid="summary-breakdown-box">₹{boxPrice.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Sweets Price</span>
            <span className="text-sm font-medium" data-testid="summary-breakdown-sweets">₹{sweetsPrice.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">GST (5%)</span>
            <span className="text-sm font-medium" data-testid="summary-breakdown-gst">₹{gst.toFixed(2)}</span>
          </div>
          <div className="border-t border-border pt-2 mt-2 flex items-center justify-between">
            <span className="font-semibold text-foreground">Total</span>
            <span className="text-xl font-bold text-primary" data-testid="summary-total">₹{finalTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button 
            className="w-full" 
            onClick={onProceedToReview}
            disabled={!canProceed}
            data-testid="proceed-to-review-summary"
          >
            {capacityPercentage > 100 ? 'Reduce Items to Proceed' : 'Proceed to Review'}
          </Button>
          <Button variant="outline" className="w-full" onClick={onBackToBoxes} data-testid="change-box">
            Change Box
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
