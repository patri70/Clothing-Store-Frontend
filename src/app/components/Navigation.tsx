import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { ShoppingBag, BarChart3, LogIn, UserPlus, Presentation, Settings, LogOut, ShieldAlert } from "lucide-react";

export default function Navigation() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, logout, user } = useAuth();

  return (
    <nav className="bg-gradient-to-r from-black to-gray-900 text-white py-3 px-4 md:px-8 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col gap-3">
        
        {/* Top Row: Logo & Profile/Logout */}
        <div className="flex items-center justify-between w-full">
          <Link to="/" className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 md:w-8 md:h-8 text-[#FF0808]" />
            <span className="text-xl md:text-2xl font-bold">
              <span className="text-white">Vanes</span>
              <span className="text-[#FF0808]">.com</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg">
                <span className="text-[10px] md:text-xs text-gray-400 hidden xs:inline">Hi, {user?.username}</span>
                <button onClick={logout} className="p-2 hover:text-[#FF0808] transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => navigate("/login")} className="text-xs md:text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded font-bold transition-colors">
                  Login
                </button>
                <button onClick={() => navigate("/register")} className="text-xs md:text-sm bg-[#FF0808] hover:bg-[#D70606] px-3 py-1.5 rounded font-bold transition-colors">
                  Register
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row: Navigation Links (Scrollable on mobile) */}
        <div className="flex items-center justify-start md:justify-center gap-4 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          <Link to="/shop" className="hover:text-[#FF0808] whitespace-nowrap flex items-center gap-1 text-sm md:text-base">
            <ShoppingBag className="w-4 h-4" /> Shop
          </Link>
          <Link to="/" className="hover:text-[#FF0808] whitespace-nowrap flex items-center gap-1 text-sm md:text-base">
            <Presentation className="w-4 h-4" /> Home
          </Link>
          <Link to="/statistics" className="hover:text-[#FF0808] whitespace-nowrap flex items-center gap-1 text-sm md:text-base">
            <BarChart3 className="w-4 h-4" /> Analytics
          </Link>
          {isAdmin && (
            <>
              <Link to="/admin" className="hover:text-[#FF0808] whitespace-nowrap flex items-center gap-1 text-sm md:text-base font-bold text-[#FF0808]">
                <Settings className="w-4 h-4" /> Admin
              </Link>
              <Link to="/admin/security" className="hover:text-[#FF0808] whitespace-nowrap flex items-center gap-1 text-sm md:text-base font-bold text-orange-500">
                <ShieldAlert className="w-4 h-4" /> Security
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}