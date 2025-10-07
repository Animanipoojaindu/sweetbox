import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, Plus, Minus, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Box, Sweet, SelectedSweet } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface SweetSelectorProps {
  selectedSweets: Record<string, SelectedSweet>;
  onAddSweet: (sweetId: string, quantity: number, unit: 'piece' | 'weight') => void;
  onRemoveSweet: (sweetId: string) => void;
  onUpdateQuantity: (sweetId: string, quantity: number) => void;
  onUpdateUnit: (sweetId: string, unit: 'piece' | 'weight') => void;
  selectedBox: Box;
  onProceedToReview: () => void;
}

export function SweetSelector({ 
  selectedSweets, 
  onAddSweet, 
  onRemoveSweet, 
  onUpdateQuantity, 
  onUpdateUnit, 
  selectedBox,
  onProceedToReview 
}: SweetSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const { toast } = useToast();

  const { data: sweets, isLoading } = useQuery<Sweet[]>({
    queryKey: activeCategory === 'all' ? ['/api/sweets'] : ['/api/sweets', { category: activeCategory }],
  });

  const recommendationMutation = useMutation({
    mutationFn: async () => {
      const selectedSweetsList = Object.entries(selectedSweets).map(([id, sweet]) => ({
        id,
        name: sweet.sweetId,
        category: 'traditional' // This would come from the sweet data
      }));

      const availableSweets = sweets?.map(sweet => ({
        id: sweet.id,
        name: sweet.name,
        category: sweet.category || 'traditional',
        pricePerWeight: parseFloat(sweet.pricePerWeight),
        pricePerPiece: parseFloat(sweet.pricePerPiece),
        weightPerPiece: sweet.weightPerPiece,
      })) || [];

      const response = await apiRequest('POST', '/api/ai/recommendations', {
        boxCapacity: selectedBox.capacity,
        boxSections: selectedBox.sections,
        currentWeight: getCurrentWeight(),
        selectedSweets: selectedSweetsList,
        availableSweets,
      });

      return response.json();
    },
    onSuccess: (data) => {
      if (data.recommendations?.length > 0) {
        toast({
          title: "AI Recommendations Ready!",
          description: `We found ${data.recommendations.length} great suggestions for your box.`,
        });
      }
    },
  });

  const getCurrentWeight = () => {
    return Object.values(selectedSweets).reduce((total, sweet) => {
      if (sweet.unit === 'piece') {
        const sweetData = sweets?.find(s => s.id === sweet.sweetId);
        return total + (sweet.quantity * (sweetData?.weightPerPiece || 0));
      } else {
        return total + (sweet.quantity * 100); // 100g units
      }
    }, 0);
  };

  const categories = [
    { id: 'all', name: 'All Sweets' },
    { id: 'milk-based', name: 'Milk Based' },
    { id: 'dry-fruits', name: 'Dry Fruits' },
    { id: 'traditional', name: 'Traditional' },
    { id: 'sugar-free', name: 'Sugar Free' },
  ];

  const handleQuantityChange = (sweetId: string, quantity: number) => {
    if (quantity <= 0) {
      onRemoveSweet(sweetId);
    } else {
      if (!selectedSweets[sweetId]) {
        onAddSweet(sweetId, quantity, 'piece');
      } else {
        onUpdateQuantity(sweetId, quantity);
      }
    }
  };

  const handleAddRecommended = (sweetId: string) => {
    onAddSweet(sweetId, 3, 'piece');
    toast({
      title: "Added recommended sweet!",
      description: "AI picked a great choice for your box.",
    });
  };

  const canProceed = Object.keys(selectedSweets).length > 0;

  if (isLoading) {
    return (
      <div>
        <div className="bg-gradient-to-r from-secondary/20 to-primary/20 border border-secondary/30 rounded-lg p-4 mb-6">
          <div className="skeleton h-20 w-full"></div>
        </div>
        <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="skeleton h-10 w-24 rounded-lg flex-shrink-0"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} className="p-4">
              <div className="flex space-x-4">
                <div className="skeleton w-24 h-24 rounded-lg"></div>
                <div className="flex-1">
                  <div className="skeleton h-4 w-3/4 mb-2"></div>
                  <div className="skeleton h-3 w-1/2 mb-3"></div>
                  <div className="skeleton h-8 w-full"></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!sweets?.length) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold text-foreground mb-4">No sweets available</h3>
        <p className="text-muted-foreground">Please check back later for our sweet selection.</p>
      </div>
    );
  }

  return (
    <div>
      {/* AI Recommendations Banner */}
      <div className="bg-gradient-to-r from-secondary/20 to-primary/20 border border-secondary/30 rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3">
          <div className="ai-badge w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">AI Recommendations</h3>
            <p className="text-sm text-muted-foreground mb-3">Based on your box selection and popular combinations</p>
            <div className="flex flex-wrap gap-2">
              {sweets.filter(s => s.isAiPick).slice(0, 3).map((sweet) => (
                <Button
                  key={sweet.id}
                  variant="outline"
                  size="sm"
                  className="bg-white border-primary text-primary hover:bg-primary hover:text-white"
                  onClick={() => handleAddRecommended(sweet.id)}
                  data-testid={`add-recommended-${sweet.id}`}
                >
                  <Plus className="w-3 h-3 mr-1" />
                  {sweet.name}
                </Button>
              ))}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => recommendationMutation.mutate()}
                disabled={recommendationMutation.isPending}
                data-testid="get-ai-recommendations"
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {recommendationMutation.isPending ? 'Getting...' : 'Get AI Suggestions'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={activeCategory === category.id ? "default" : "secondary"}
            size="sm"
            className="whitespace-nowrap"
            onClick={() => setActiveCategory(category.id)}
            data-testid={`category-${category.id}`}
          >
            {category.name}
          </Button>
        ))}
      </div>

      {/* Sweet Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {sweets
          .filter(sweet => activeCategory === 'all' || sweet.category === activeCategory)
          .map((sweet) => {
            const selectedSweet = selectedSweets[sweet.id];
            const isSelected = !!selectedSweet;
            const quantity = selectedSweet?.quantity || 0;
            const unit = selectedSweet?.unit || 'piece';

            return (
              <Card key={sweet.id} className={`sweet-item p-4 cursor-pointer hover:shadow-lg ${isSelected ? 'selected' : ''}`} data-testid={`sweet-item-${sweet.id}`}>
                <div className="flex space-x-4">
                  <img src={sweet.imageUrl || ''} alt={sweet.name} className="w-24 h-24 object-cover rounded-lg" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-foreground">{sweet.name}</h4>
                        <p className="text-xs text-muted-foreground">{sweet.description}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        {sweet.isPopular && <Badge variant="popular" className="text-xs">Popular</Badge>}
                        {sweet.isAiPick && (
                          <Badge variant="ai" className="text-xs">
                            <Sparkles className="w-3 h-3 mr-1" />
                            AI Pick
                          </Badge>
                        )}
                        {sweet.isPremium && <Badge variant="premium" className="text-xs">Premium</Badge>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Weight:</span>
                        <span className="font-semibold text-foreground ml-1">₹{sweet.pricePerWeight}/100g</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Piece:</span>
                        <span className="font-semibold text-foreground ml-1">₹{sweet.pricePerPiece}/pc</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-8 h-8 rounded-full p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuantityChange(sweet.id, Math.max(0, quantity - 1));
                        }}
                        data-testid={`decrement-${sweet.id}`}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <Input
                        type="number"
                        value={quantity}
                        onChange={(e) => handleQuantityChange(sweet.id, parseInt(e.target.value) || 0)}
                        className="w-16 text-center text-sm font-semibold"
                        min="0"
                        onClick={(e) => e.stopPropagation()}
                        data-testid={`quantity-input-${sweet.id}`}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-8 h-8 rounded-full p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuantityChange(sweet.id, quantity + 1);
                        }}
                        data-testid={`increment-${sweet.id}`}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                      <Select
                        value={unit}
                        onValueChange={(value: 'piece' | 'weight') => onUpdateUnit(sweet.id, value)}
                      >
                        <SelectTrigger className="w-24 text-sm" onClick={(e) => e.stopPropagation()} data-testid={`unit-select-${sweet.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="piece">Piece</SelectItem>
                          <SelectItem value="weight">100g</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
      </div>

      {/* Proceed Button */}
      <div className="flex justify-center">
        <Button
          onClick={onProceedToReview}
          disabled={!canProceed}
          size="lg"
          className="px-8"
          data-testid="proceed-to-review"
        >
          Proceed to Review ({Object.keys(selectedSweets).length} items)
        </Button>
      </div>
    </div>
  );
}
