import { useState } from "react";
import { Machine } from "./MachineForm";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Search, Download, Trash2, Edit, ArrowUpDown, ArrowUp, ArrowDown, MapPin } from "lucide-react";
import * as XLSX from "xlsx";

interface MachineTableProps {
  machines: Machine[];
  onDeleteMachine: (id: string) => void;
  onEditMachine: (machine: Machine) => void;
}

type SortField = keyof Machine | null;
type SortDirection = "asc" | "desc";

export function MachineTable({ machines, onDeleteMachine, onEditMachine }: MachineTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (field: keyof Machine) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // New field, default to ascending
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: keyof Machine) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-4 w-4 inline opacity-50" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="ml-1 h-4 w-4 inline" />
    ) : (
      <ArrowDown className="ml-1 h-4 w-4 inline" />
    );
  };

  const filteredMachines = machines.filter((machine) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      machine.machineNumber.toLowerCase().includes(searchLower) ||
      machine.location.toLowerCase().includes(searchLower) ||
      machine.description.toLowerCase().includes(searchLower) ||
      machine.paymentSystem.toLowerCase().includes(searchLower) ||
      machine.otherDetails.toLowerCase().includes(searchLower) ||
      machine.type.toLowerCase().includes(searchLower)
    );
  });

  // Sort the filtered machines
  const sortedMachines = [...filteredMachines].sort((a, b) => {
    if (!sortField) return 0;

    const aValue = a[sortField]?.toString().toLowerCase() || "";
    const bValue = b[sortField]?.toString().toLowerCase() || "";

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      machines.map((m) => ({
        "Machine Number": m.machineNumber,
        "Type": m.type,
        "Machine Location": m.location,
        Description: m.description,
        "Nayax/Windcave Serial Number": m.paymentSystem,
        "Other Details": m.otherDetails,
        "Map Link": m.mapLink,
        "Color": m.color,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Machines");
    XLSX.writeFile(workbook, `machines_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(machines, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `machines_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Machine Inventory ({machines.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="search">Search Machines</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by any field..."
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={exportToExcel}
              disabled={machines.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export Excel
            </Button>
            <Button
              variant="outline"
              onClick={exportToJSON}
              disabled={machines.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export JSON
            </Button>
          </div>
        </div>

        {filteredMachines.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {machines.length === 0
              ? "No machines added yet. Add your first machine above."
              : "No machines match your search."}
          </div>
        ) : (
          <div className="border rounded-lg overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]"></TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("machineNumber")}
                  >
                    Machine Number
                    {getSortIcon("machineNumber")}
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("type")}
                  >
                    Type
                    {getSortIcon("type")}
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("location")}
                  >
                    Location
                    {getSortIcon("location")}
                  </TableHead>
                  <TableHead className="w-[60px]">Map</TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("description")}
                  >
                    Description
                    {getSortIcon("description")}
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("paymentSystem")}
                  >
                    Nayax/Windcave S/N
                    {getSortIcon("paymentSystem")}
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("otherDetails")}
                  >
                    Other Details
                    {getSortIcon("otherDetails")}
                  </TableHead>
                  <TableHead className="w-[120px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedMachines.map((machine) => (
                  <TableRow key={machine.id}>
                    <TableCell>
                      <div
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: machine.color }}
                        title="Color indicator"
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {machine.machineNumber}
                    </TableCell>
                    <TableCell>{machine.type || "-"}</TableCell>
                    <TableCell>{machine.location || "-"}</TableCell>
                    <TableCell>
                      {machine.mapLink ? (
                        <a 
                          href={machine.mapLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center hover:text-primary transition-colors"
                          title="Open map location"
                        >
                          <MapPin className="h-4 w-4" />
                        </a>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>{machine.description || "-"}</TableCell>
                    <TableCell>{machine.paymentSystem || "-"}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {machine.otherDetails || "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditMachine(machine)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeleteMachine(machine.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}