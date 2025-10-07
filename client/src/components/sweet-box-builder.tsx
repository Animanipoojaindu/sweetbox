import { useState } from "react";
import { BoxSelector } from "./box-selector";
import { SweetSelector } from "./sweet-selector";
import { OrderSummary } from "./order-summary";
import { ReviewSection } from "./review-section";
import { useSweetBox } from "@/hooks/use-sweet-box";
import { Sparkles, Box, Truck } from "lucide-react";

export function SweetBoxBuilder() {
  const [currentStep, setCurrentStep] = useState<'box' | 'sweets' | 'review'>('box');
  const {
    selectedBox,
    selectedSweets,
    setSelectedBox,
    addSweet,
    removeSweet,
    updateSweetQuantity,
    updateSweetUnit,
    getTotalPrice,
    getTotalWeight,
    getCapacityPercentage
  } = useSweetBox();

  const handleBoxSelect = (boxId: string) => {
    setSelectedBox(boxId);
    setCurrentStep('sweets');
  };

  const handleProceedToReview = () => {
    setCurrentStep('review');
  };

  const handleBackToSweets = () => {
    setCurrentStep('sweets');
  };

  const handleBackToBoxes = () => {
    setCurrentStep('box');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="font-display text-2xl font-bold text-primary">
                <Box className="inline mr-2" />
                SweetBox
              </div>
              <div className="hidden md:flex space-x-6">
                <a href="#" className="text-foreground hover:text-primary font-medium">Home</a>
                <a href="#" className="text-primary font-semibold border-b-2 border-primary pb-1">Custom Boxes</a>
                <a href="#" className="text-foreground hover:text-primary font-medium">Sweets</a>
                <a href="#" className="text-foreground hover:text-primary font-medium">About</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-foreground hover:text-primary" data-testid="search-button">
                <i className="fas fa-search text-lg"></i>
              </button>
              <button className="text-foreground hover:text-primary" data-testid="user-button">
                <i className="fas fa-user text-lg"></i>
              </button>
              <button className="relative text-foreground hover:text-primary" data-testid="cart-button">
                <i className="fas fa-shopping-cart text-lg"></i>
                <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">0</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Create Your Perfect Sweet Box
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
              Customize your own sweet box with our AI-powered recommendations. Choose from premium Indian sweets and create the perfect gift or treat.
            </p>
            <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Sparkles className="text-secondary mr-2 w-4 h-4" />
                <span>AI Recommendations</span>
              </div>
              <div className="flex items-center">
                <Box className="text-primary mr-2 w-4 h-4" />
                <span>Premium Packaging</span>
              </div>
              <div className="flex items-center">
                <Truck className="text-accent mr-2 w-4 h-4" />
                <span>Fast Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 'box' ? 'bg-primary text-primary-foreground' : 
                selectedBox ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                1
              </div>
              <span className={`ml-2 text-sm font-medium ${
                currentStep === 'box' || selectedBox ? 'text-foreground' : 'text-muted-foreground'
              }`}>Choose Box</span>
            </div>
            <div className="w-16 h-1 bg-border"></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 'sweets' ? 'bg-primary text-primary-foreground' :
                currentStep === 'review' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                2
              </div>
              <span className={`ml-2 text-sm font-medium ${
                currentStep === 'sweets' || currentStep === 'review' ? 'text-foreground' : 'text-muted-foreground'
              }`}>Select Sweets</span>
            </div>
            <div className="w-16 h-1 bg-border"></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 'review' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                3
              </div>
              <span className={`ml-2 text-sm font-medium ${
                currentStep === 'review' ? 'text-foreground' : 'text-muted-foreground'
              }`}>Review & Add</span>
            </div>
          </div>
        </div>

        {/* Step Content */}
        {currentStep === 'box' && (
          <BoxSelector onBoxSelect={handleBoxSelect} />
        )}

        {currentStep === 'sweets' && selectedBox && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <SweetSelector 
                selectedSweets={selectedSweets}
                onAddSweet={addSweet}
                onRemoveSweet={removeSweet}
                onUpdateQuantity={updateSweetQuantity}
                onUpdateUnit={updateSweetUnit}
                selectedBox={selectedBox}
                onProceedToReview={handleProceedToReview}
              />
            </div>
            <div className="lg:col-span-1">
              <OrderSummary 
                selectedBox={selectedBox}
                selectedSweets={selectedSweets}
                totalPrice={getTotalPrice()}
                totalWeight={getTotalWeight()}
                capacityPercentage={getCapacityPercentage()}
                onProceedToReview={handleProceedToReview}
                onBackToBoxes={handleBackToBoxes}
              />
            </div>
          </div>
        )}

        {currentStep === 'review' && selectedBox && (
          <ReviewSection
            selectedBox={selectedBox}
            selectedSweets={selectedSweets}
            totalPrice={getTotalPrice()}
            totalWeight={getTotalWeight()}
            onBackToSweets={handleBackToSweets}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-display text-xl font-bold text-primary mb-4">SweetBox</h3>
              <p className="text-sm text-muted-foreground">Creating perfect sweet moments with AI-powered customization.</p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">About Us</a></li>
                <li><a href="#" className="hover:text-primary">Our Sweets</a></li>
                <li><a href="#" className="hover:text-primary">Custom Boxes</a></li>
                <li><a href="#" className="hover:text-primary">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Customer Care</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Shipping Info</a></li>
                <li><a href="#" className="hover:text-primary">Returns</a></li>
                <li><a href="#" className="hover:text-primary">FAQ</a></li>
                <li><a href="#" className="hover:text-primary">Track Order</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Connect With Us</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-muted-foreground hover:text-primary"><i className="fab fa-facebook text-xl"></i></a>
                <a href="#" className="text-muted-foreground hover:text-primary"><i className="fab fa-instagram text-xl"></i></a>
                <a href="#" className="text-muted-foreground hover:text-primary"><i className="fab fa-twitter text-xl"></i></a>
                <a href="#" className="text-muted-foreground hover:text-primary"><i className="fab fa-whatsapp text-xl"></i></a>
              </div>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 SweetBox. All rights reserved. Powered by AI.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
