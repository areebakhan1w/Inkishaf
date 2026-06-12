import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Network, 
  Search, 
  Bot, 
  FileText, 
  BarChart, 
  LogOut,
  GitMerge,
  BrainCircuit,
  Target,
  Landmark
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetMe } from "@workspace/api-client-react";

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { data: user } = useGetMe();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/graph", label: "Knowledge Graph", icon: Network },
    { href: "/entity-resolution", label: "Entity Resolution", icon: GitMerge },
    { href: "/graph-intelligence", label: "Graph Intelligence", icon: BrainCircuit },
    { href: "/investigations", label: "Investigations", icon: Search },
    { href: "/ai-investigator", label: "AI Investigator", icon: Bot },
    { href: "/model-evaluation", label: "Model Evaluation", icon: Target },
    { href: "/industry-applications", label: "AML / KYC Module", icon: Landmark },
    { href: "/reports", label: "Reports", icon: FileText },
    { href: "/analytics", label: "Analytics", icon: BarChart },
  ];

  const handleLogout = () => {
    localStorage.removeItem("shanakht_token");
    setLocation("/login");
  };

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border h-screen flex flex-col flex-shrink-0 text-sidebar-foreground">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-wider">SHANAKHT AI</h1>
        <p className="text-sm text-sidebar-foreground/70 font-semibold mt-1">شناخت</p>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
          
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{link.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{user?.name || "Officer"}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-sidebar-accent rounded text-[10px] uppercase font-bold tracking-wider">
              {user?.role?.replace("_", " ") || "TAX ENFORCEMENT"}
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent rounded-md transition-colors"
            title="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
