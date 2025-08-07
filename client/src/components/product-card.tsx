import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingCart, Star } from "lucide-react";
import { Product } from "@shared/schema";
import { useCart } from "@/contexts/cart-context";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem(product);
    toast({
      title: "Produit ajouté !",
      description: `${product.name} a été ajouté à votre panier.`,
    });
  };

  const getCategoryBadgeColor = (category?: string | null) => {
    switch (category?.toLowerCase()) {
      case "électronique":
        return "bg-accent text-accent-foreground";
      case "mode":
        return "bg-secondary text-secondary-foreground";
      case "gaming":
        return "bg-purple text-white";
      default:
        return "bg-mint text-white";
    }
  };

  const getCategoryLabel = (category?: string | null) => {
    switch (category?.toLowerCase()) {
      case "électronique":
        return "Tendance";
      case "mode":
        return "Mode";
      case "gaming":
        return "Gaming";
      default:
        return "Nouveau";
    }
  };

  return (
    <Card 
      className="group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden"
      data-testid={`card-product-${product.id}`}
    >
      <div className="relative">
        <img
          src={product.imageUrl || "https://via.placeholder.com/400x300?text=Produit"}
          alt={product.name}
          className="w-full h-48 object-cover"
        />
        {!product.inStock && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <Badge variant="destructive">Rupture de stock</Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <Badge className={getCategoryBadgeColor(product.category)}>
            {getCategoryLabel(product.category)}
          </Badge>
          <div className="flex text-sunny">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>
        </div>
        
        <h3 className="text-lg font-poppins font-semibold text-dark mb-2" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4" data-testid={`text-product-description-${product.id}`}>
          {product.description}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary" data-testid={`text-product-price-${product.id}`}>
            {parseFloat(product.price).toLocaleString()} XAF
          </span>
          <Button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className="btn-primary transform hover:scale-105 transition-transform"
            size="icon"
            data-testid={`button-add-to-cart-${product.id}`}
          >
            <ShoppingCart className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
