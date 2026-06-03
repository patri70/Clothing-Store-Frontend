import { useState } from "react";
import { useNavigate } from "react-router";
import { useProducts } from "../context/ProductContext";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Star, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react";
import imgImage4 from "../../assets/9ddd1d8752981aa001d45f72622c714dd6acb4bc.png";
import imgImage5 from "../../assets/de061ef6e608d29cad02f473fd03784ea3f91b1b.png";
import imgImage6 from "../../assets/b1e61676f58986b1987ae38fd979c7d8c97e1f11.png";
import imgImage7 from "../../assets/1bc355884a1cfe1ac7a479210c7b680407ad260b.png";
import imgImage8 from "../../assets/e2664f5588505a2ee1e4e31269dfd8919f907071.png";
import imgImage9 from "../../assets/dd2a6b95246252eb8cefc6a928916935b6efe817.png";
import imgImage10 from "../../assets/02d1d80b6508740dc054ed461279cc0e8c8bd843.png";

const productImages: Record<string, string> = {
  "#001": imgImage4,
  "#002": imgImage5,
  "#003": imgImage6,
  "#004": imgImage7,
  "#005": imgImage8,
  "#006": imgImage9,
};

type SortOption = "featured" | "price-low" | "price-high" | "rating" | "sales";

export default function ShopPage() {
  const navigate = useNavigate();
  const { products, loading, filterProductsByCategory } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const categories = ["All", "Jeans", "Dresses", "Jackets", "Accessories"]; 
  
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    filterProductsByCategory(cat);
  };

  const filteredProducts = products; 

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "sales":
        return b.sales - a.sales;
      default:
        return Number(a.id) - Number(b.id);
    }
  });

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= Math.round(rating)
                ? "fill-[#FF0808] text-[#FF0808]"
                : "fill-gray-300 text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative h-[400px] md:h-[600px] overflow-hidden">
        <img 
          src={imgImage10} 
          alt="Hero" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30" />
        <div className="relative h-full flex flex-col items-center justify-center text-white px-4 md:px-8">
          <h1 className="text-5xl md:text-7xl font-bold mb-4 text-center">
            <span className="text-white">Vanes</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 font-light">Style in every step</p>
          <button className="bg-black hover:bg-[#FF0808] text-white px-6 py-3 md:px-8 md:py-4 rounded-lg text-lg md:text-xl transition-all transform hover:scale-105">
            Discover Collection
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-gray-50 border-y py-4 sticky top-[100px] md:top-[72px] z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Categories: Scrollable on mobile */}
            <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "bg-[#FF0808] text-white shadow-md"
                      : "bg-white text-gray-600 hover:bg-gray-200 border"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort: Mobile friendly select */}
            <div className="flex items-center gap-3 w-full md:w-auto justify-between border-t md:border-none pt-3 md:pt-0">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <ArrowUpDown className="w-4 h-4" />
                <span>Sort by:</span>
              </div>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent font-semibold focus:outline-none text-sm border rounded px-2 py-1"
              >
                <option value="featured">Default</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="sales">Best Selling</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <p className="text-gray-500">
            Showing <span className="font-bold text-black">{sortedProducts.length}</span> products
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-2xl text-gray-400">Loading collection...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {sortedProducts.map((product) => (
              <Card 
                key={product.id} 
                className="group border-none shadow-none cursor-pointer overflow-hidden"
                onClick={() => navigate(`/product/${encodeURIComponent(product.id)}`)}
              >
                <CardContent className="p-0">
                  <div className="relative aspect-[3/4] mb-4 overflow-hidden rounded-xl">
                    <img
                      src={product.image || productImages[product.id] || imgImage4}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <Badge className="absolute top-4 right-4 bg-white/90 text-black hover:bg-white">
                      New
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400 uppercase tracking-widest">{product.category}</span>
                      {renderStars(product.rating)}
                    </div>
                    <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
                    <p className="text-[#FF0808] font-bold text-xl">${product.price}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Pagination Placeholder */}
      <div className="max-w-7xl mx-auto px-8 pb-20 flex justify-center gap-2">
        <button className="w-10 h-10 rounded-lg border flex items-center justify-center hover:bg-gray-50 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center">1</button>
        <button className="w-10 h-10 rounded-lg border flex items-center justify-center hover:bg-gray-50 transition-colors">2</button>
        <button className="w-10 h-10 rounded-lg border flex items-center justify-center hover:bg-gray-50 transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}