import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Plus, X } from "lucide-react";

export interface Machine {
  id: string;
  machineNumber: string;
  location: string;
  description: string;
  paymentSystem: string;
  otherDetails: string;
  type: string;
  color: string;
  mapLink: string;
}

interface MachineFormProps {
  onAddMachine: (machine: Machine) => void;
  editingMachine?: Machine | null;
  onUpdateMachine?: (machine: Machine) => void;
  onCancelEdit?: () => void;
}

const COLOR_OPTIONS = [
  { name: "Blue", value: "#3b82f6" },
  { name: "Red", value: "#ef4444" },
  { name: "Green", value: "#22c55e" },
  { name: "Yellow", value: "#eab308" },
  { name: "Purple", value: "#a855f7" },
  { name: "Orange", value: "#f97316" },
  { name: "Pink", value: "#ec4899" },
  { name: "Teal", value: "#14b8a6" },
  { name: "Gray", value: "#6b7280" },
];

export function MachineForm({ onAddMachine, editingMachine, onUpdateMachine, onCancelEdit }: MachineFormProps) {
  const [formData, setFormData] = useState({
    machineNumber: "",
    location: "",
    description: "",
    paymentSystem: "",
    otherDetails: "",
    type: "",
    color: "#3b82f6",
    mapLink: "",
  });

  // Update form when editing a machine
  useEffect(() => {
    if (editingMachine) {
      setFormData({
        machineNumber: editingMachine.machineNumber,
        location: editingMachine.location,
        description: editingMachine.description,
        paymentSystem: editingMachine.paymentSystem,
        otherDetails: editingMachine.otherDetails,
        type: editingMachine.type,
        color: editingMachine.color,
        mapLink: editingMachine.mapLink,
      });
    } else {
      setFormData({
        machineNumber: "",
        location: "",
        description: "",
        paymentSystem: "",
        otherDetails: "",
        type: "",
        color: "#3b82f6",
        mapLink: "",
      });
    }
  }, [editingMachine]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.machineNumber.trim()) {
      alert("Please enter a machine number");
      return;
    }

    const machine: Machine = {
      id: editingMachine ? editingMachine.id : Date.now().toString(),
      ...formData,
    };

    if (editingMachine && onUpdateMachine) {
      onUpdateMachine(machine);
    } else {
      onAddMachine(machine);
    }
    
    // Reset form
    setFormData({
      machineNumber: "",
      location: "",
      description: "",
      paymentSystem: "",
      otherDetails: "",
      type: "",
      color: "#3b82f6",
      mapLink: "",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{editingMachine ? "Edit Machine" : "Add New Machine"}</CardTitle>
          {editingMachine && onCancelEdit && (
            <Button variant="ghost" size="sm" onClick={onCancelEdit}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="machineNumber">Machine Number *</Label>
              <Input
                id="machineNumber"
                value={formData.machineNumber}
                onChange={(e) =>
                  setFormData({ ...formData, machineNumber: e.target.value })
                }
                placeholder="e.g., M-001"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Input
                id="type"
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                placeholder="e.g., Vending Machine, Coffee Machine"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Machine Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="e.g., Building A, Floor 2"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentSystem">Nayax/Windcave Serial Number</Label>
              <Input
                id="paymentSystem"
                value={formData.paymentSystem}
                onChange={(e) =>
                  setFormData({ ...formData, paymentSystem: e.target.value })
                }
                placeholder="e.g., NX-12345 or WC-67890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Brief description"
              />
            </div>

            <div className="space-y-2">
              <Label>Highlight Color</Label>
              <div className="flex gap-2 flex-wrap">
                {COLOR_OPTIONS.map((colorOption) => (
                  <button
                    key={colorOption.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: colorOption.value })}
                    className={`w-10 h-10 rounded-md border-2 transition-all ${
                      formData.color === colorOption.value
                        ? "border-foreground scale-110"
                        : "border-border hover:scale-105"
                    }`}
                    style={{ backgroundColor: colorOption.value }}
                    title={colorOption.name}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="otherDetails">Other Details</Label>
            <Textarea
              id="otherDetails"
              value={formData.otherDetails}
              onChange={(e) =>
                setFormData({ ...formData, otherDetails: e.target.value })
              }
              placeholder="Additional notes or details"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mapLink">Map Link</Label>
            <Input
              id="mapLink"
              value={formData.mapLink}
              onChange={(e) =>
                setFormData({ ...formData, mapLink: e.target.value })
              }
              placeholder="e.g., https://maps.google.com/..."
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="w-full md:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              {editingMachine ? "Update Machine" : "Add Machine"}
            </Button>
            {editingMachine && onCancelEdit && (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}