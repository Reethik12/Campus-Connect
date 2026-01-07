import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur">
      
      {/* 🔥 FULL WIDTH BAR */}
      <div className="flex h-16 w-full items-center justify-between px-6">

        {/* ===== LEFT EDGE: LOGO ===== */}
        <Link
          to="/"
          className="flex items-center gap-2 font-semibold text-foreground"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg">CampusConnect</span>
        </Link>

        {/* ===== RIGHT EDGE ===== */}
        {user ? (
          /* LOGGED IN */
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 rounded-md border px-3 py-1.5 hover:bg-muted">
                <User className="h-4 w-4 text-primary" />
                <span className="hidden sm:block text-sm font-medium">
                  {user.name}
                </span>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem
                onClick={() =>
                  navigate(user.role === "admin" ? "/admin" : "/student")
                }
              >
                Go to Dashboard
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                className="text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          /* 🔥 RECTANGULAR SIGN IN BUTTON */
          <Button
            asChild
            className="rounded-md px-6 py-2"
          >
            <Link to="/login">Sign In</Link>
          </Button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
