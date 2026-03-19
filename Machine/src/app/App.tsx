import { useState, useEffect } from "react";
import { MachineForm, Machine } from "./components/MachineForm";
import { MachineTable } from "./components/MachineTable";
import logo from "figma:asset/42bb3a80a833e22ecacb3dbe6f6674500eed24d1.png";
import { projectId, publicAnonKey } from "/utils/supabase/info";

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-21f0ab75`;

export default function App() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [editingMachine, setEditingMachine] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load machines from database on mount
  useEffect(() => {
    loadMachines();
  }, []);

  const loadMachines = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/machines`, {
        headers: {
          Authorization: `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load machines: ${response.statusText}`);
      }

      const data = await response.json();
      setMachines(data.machines || []);
    } catch (error) {
      console.error("Error loading machines from database:", error);
      setError("Failed to load machines from database. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMachine = async (machine: Machine) => {
    try {
      const response = await fetch(`${API_BASE_URL}/machines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(machine),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add machine");
      }

      setMachines([...machines, machine]);
    } catch (error) {
      console.error("Error adding machine to database:", error);
      alert(`Failed to add machine: ${error}`);
    }
  };

  const handleUpdateMachine = async (updatedMachine: Machine) => {
    try {
      const response = await fetch(`${API_BASE_URL}/machines/${updatedMachine.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(updatedMachine),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update machine");
      }

      setMachines(machines.map((m) => (m.id === updatedMachine.id ? updatedMachine : m)));
      setEditingMachine(null);
    } catch (error) {
      console.error("Error updating machine in database:", error);
      alert(`Failed to update machine: ${error}`);
    }
  };

  const handleEditMachine = (machine: Machine) => {
    setEditingMachine(machine);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteMachine = async (id: string) => {
    if (confirm("Are you sure you want to delete this machine?")) {
      try {
        const response = await fetch(`${API_BASE_URL}/machines/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to delete machine");
        }

        setMachines(machines.filter((m) => m.id !== id));
        if (editingMachine?.id === id) {
          setEditingMachine(null);
        }
      } catch (error) {
        console.error("Error deleting machine from database:", error);
        alert(`Failed to delete machine: ${error}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <img src={logo} className="h-12 w-auto" alt="Flying Turtle Beverage Logo" />
            <h1 className="text-3xl">Machine Inventory Manager</h1>
          </div>
          <p className="text-muted-foreground">
            Organize and track your machines with location, description, and payment system details
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-muted-foreground">Loading machines...</div>
          </div>
        ) : (
          <div className="space-y-6">
            <MachineForm 
              onAddMachine={handleAddMachine} 
              editingMachine={editingMachine}
              onUpdateMachine={handleUpdateMachine}
              onCancelEdit={() => setEditingMachine(null)}
            />
            <MachineTable 
              machines={machines} 
              onDeleteMachine={handleDeleteMachine}
              onEditMachine={handleEditMachine}
            />
          </div>
        )}
      </div>
    </div>
  );
}