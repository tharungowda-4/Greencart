import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import Simulation from "./components/Simulation";
import DriversManagement from "./components/DriversManagement";
import RoutesManagement from "./components/RoutesManagement";
import OrdersManagement from "./components/OrdersManagement";
import History from "./components/History";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <h2 className="text-xl font-semibold text-blue-600">GreenCart Logistics</h2>
        <Authenticated>
          <SignOutButton />
        </Authenticated>
      </header>
      <main className="flex-1">
        <Content />
      </main>
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const [activeTab, setActiveTab] = useState("dashboard");
  const initializeData = useMutation(api.simulation.initializeData);

  useEffect(() => {
    if (loggedInUser) {
      // Initialize sample data when user logs in
      initializeData();
    }
  }, [loggedInUser, initializeData]);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <Unauthenticated>
        <div className="flex items-center justify-center min-h-[500px] p-8">
          <div className="w-full max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-blue-600 mb-4">
                Delivery Simulation & KPI Dashboard
              </h1>
              <p className="text-xl text-gray-600 mb-2">
                Advanced logistics management system for delivery operations
              </p>
              <p className="text-lg text-gray-500">
                Sign in to your account or create a new one to get started
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
                <div className="text-3xl mb-3">📊</div>
                <h3 className="font-semibold text-gray-800 mb-2">Real-time Analytics</h3>
                <p className="text-sm text-gray-600">Track delivery performance, efficiency scores, and profit metrics in real-time</p>
              </div>
              
              <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
                <div className="text-3xl mb-3">🚀</div>
                <h3 className="font-semibold text-gray-800 mb-2">Smart Simulation</h3>
                <p className="text-sm text-gray-600">Run delivery simulations with traffic, driver fatigue, and cost optimization</p>
              </div>
              
              <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
                <div className="text-3xl mb-3">👥</div>
                <h3 className="font-semibold text-gray-800 mb-2">Fleet Management</h3>
                <p className="text-sm text-gray-600">Manage drivers, routes, and orders with comprehensive tracking tools</p>
              </div>
            </div>
            
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        <div className="flex">
          {/* Sidebar Navigation */}
          <nav className="w-64 bg-white shadow-sm border-r min-h-screen">
            <div className="p-4">
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800 font-medium">
                  Welcome back!
                </p>
                <p className="text-xs text-blue-600">
                  {loggedInUser?.name || loggedInUser?.email || "User"}
                </p>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Navigation</h3>
              <ul className="space-y-2">
                {[
                  { id: "dashboard", label: "Dashboard", icon: "📊" },
                  { id: "simulation", label: "Simulation", icon: "🚀" },
                  { id: "drivers", label: "Drivers", icon: "👥" },
                  { id: "routes", label: "Routes", icon: "🗺️" },
                  { id: "orders", label: "Orders", icon: "📦" },
                  { id: "history", label: "History", icon: "📈" },
                ].map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                        activeTab === item.id
                          ? "bg-blue-100 text-blue-700 font-medium"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <span className="mr-3">{item.icon}</span>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* Main Content */}
          <div className="flex-1 p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-800">
                Welcome, {loggedInUser?.name || loggedInUser?.email || "Admin"}!
              </h1>
              <p className="text-gray-600">
                Manage your delivery operations and track performance metrics
              </p>
            </div>

            {activeTab === "dashboard" && <Dashboard />}
            {activeTab === "simulation" && <Simulation />}
            {activeTab === "drivers" && <DriversManagement />}
            {activeTab === "routes" && <RoutesManagement />}
            {activeTab === "orders" && <OrdersManagement />}
            {activeTab === "history" && <History />}
          </div>
        </div>
      </Authenticated>
    </div>
  );
}
