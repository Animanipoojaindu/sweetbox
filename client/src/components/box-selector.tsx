import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Filter, ArrowUpDown, Sparkles } from "lucide-react";
import type { Box } from "@shared/schema";

interface BoxSelectorProps {
  onBoxSelect: (boxId: string) => void;
}

export function BoxSelector({ onBoxSelect }: BoxSelectorProps) {
  const { data: boxes, isLoading } = useQuery<Box[]>({
    queryKey: ['/api/boxes'],
  });

  if (isLoading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-3xl font-bold text-foreground">Select Your Box</h2>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" data-testid="filter-button">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm" data-testid="sort-button">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Sort
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="skeleton w-full h-48"></div>
              <CardContent className="p-5">
                <div className="skeleton h-4 w-3/4 mb-2"></div>
                <div className="skeleton h-3 w-1/2 mb-4"></div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="skeleton h-16 rounded-lg"></div>
                  <div className="skeleton h-16 rounded-lg"></div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="skeleton h-8 w-16"></div>
                  <div className="skeleton h-10 w-20"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!boxes?.length) {
    return (
      <div className="text-center py-12">
        <h2 className="font-display text-3xl font-bold text-foreground mb-4">No boxes available</h2>
        <p className="text-muted-foreground">Please check back later for our sweet box options.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-3xl font-bold text-foreground">Select Your Box</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" data-testid="filter-button">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm" data-testid="sort-button">
            <ArrowUpDown className="w-4 h-4 mr-2" />
            Sort
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {boxes.map((box) => (
          <Card key={box.id} className="product-card overflow-hidden cursor-pointer" onClick={() => onBoxSelect(box.id)} data-testid={`box-card-${box.id}`}>
            <img src={box.imageUrl || ''} alt={box.name} className="w-full h-48 object-cover" />
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{box.name}</h3>
                  <p className="text-sm text-muted-foreground">{box.description}</p>
                </div>
                {box.isAiPick && (
                  <Badge variant="ai" data-testid={`ai-badge-${box.id}`}>
                    <Sparkles className="w-3 h-3 mr-1" />
                    AI Pick
                  </Badge>
                )}
                {box.isPopular && (
                  <Badge variant="popular" data-testid={`popular-badge-${box.id}`}>
                    Popular
                  </Badge>
                )}
                {box.isPremium && (
                  <Badge variant="premium" data-testid={`premium-badge-${box.id}`}>
                    Premium
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Capacity</p>
                  <p className="text-lg font-bold text-primary">{box.capacity}g</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Sections</p>
                  <p className="text-lg font-bold text-secondary">{box.sections}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Box Price</p>
                  <p className="text-2xl font-bold text-foreground" data-testid={`box-price-${box.id}`}>₹{box.price}</p>
                </div>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid={`select-box-${box.id}`}>
                  Select
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
