
"use client";

import * as React from "react";
import { properties as initialProperties, Property, propertyDataToCsv } from "@/data/properties";
import { PropertyTable } from "@/components/property-table";
import { ExcelDrop } from "@/components/excel-drop";
import { ListingGenerator } from "@/components/listing-generator";
import { getPropertiesFromLocal } from "@/lib/local-storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Building, Landmark, Download } from "lucide-react";

export default function Home() {
  const [properties, setProperties] = React.useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = React.useState<Property[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // Load properties from local storage on mount
  React.useEffect(() => {
    const loadProperties = () => {
      const storedProperties = getPropertiesFromLocal();
      setProperties(storedProperties.length > 0 ? storedProperties : initialProperties);
      setIsLoading(false);
    };
    loadProperties();
  }, []);

  const handlePropertiesLoaded = (newProperties: Property[]) => {
    setProperties(newProperties);
  };

  const [addressFilter, setAddressFilter] = React.useState("");
  const [priceRange, setPriceRange] = React.useState<[number, number]>([300000, 1500000]);
  const [sizeRange, setSizeRange] = React.useState<[number, number]>([200, 1000]);
  const [statusFilter, setStatusFilter] = React.useState("all");


  
  const applyFilters = React.useCallback(() => {
    let result = properties;

    if (addressFilter) {
      result = result.filter((p) =>
        p.address.toLowerCase().includes(addressFilter.toLowerCase())
      );
    }

    result = result.filter(p => (p.price ?? 0) >= priceRange[0] && (p.price ?? 0) <= priceRange[1]);
    result = result.filter(p => (p.size ?? 0) >= sizeRange[0] && (p.size ?? 0) <= sizeRange[1]);

    if (statusFilter !== "all") {
      if (statusFilter === "registered") {
        result = result.filter((p) => p.regoDue.toLowerCase() === "registered");
      } else {
        result = result.filter((p) => p.regoDue.toLowerCase() !== "registered");
      }
    }
    
    setFilteredProperties(result);
  }, [properties, addressFilter, priceRange, sizeRange, statusFilter]);


  React.useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const resetFilters = () => {
    setAddressFilter("");
    setPriceRange([300000, 1500000]);
    setSizeRange([200, 1000]);
    setStatusFilter("all");
    setFilteredProperties(properties);
  };

  const handleExport = () => {
    const csvData = propertyDataToCsv(filteredProperties);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
        URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'properties.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-80 border-r border-border p-6 space-y-6 hidden md:flex md:flex-col">
        <div className="flex items-center gap-2">
            <Landmark className="h-10 w-10 text-primary" />
            <div>
              <h1 className="text-2xl font-bold">Excel to Estate</h1>
              <p className="text-sm text-muted-foreground">Property Listings</p>
            </div>
        </div>

        <Separator />

        <div className="space-y-4 flex-grow">
          <h3 className="text-lg font-semibold">Filters</h3>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              placeholder="Search by address..."
              value={addressFilter}
              onChange={(e) => setAddressFilter(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Price Range</Label>
            <Slider
              value={priceRange}
              onValueChange={(value) => setPriceRange(value as [number, number])}
              min={300000}
              max={1500000}
              step={10000}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>${priceRange[0].toLocaleString()}</span>
                <span>${priceRange[1].toLocaleString()}</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Size (m²)</Label>
             <Slider
              value={sizeRange}
              onValueChange={(value) => setSizeRange(value as [number, number])}
              min={200}
              max={1000}
              step={10}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>{sizeRange[0]} m²</span>
                <span>{sizeRange[1]} m²</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Registration Status</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="registered">Registered</SelectItem>
                <SelectItem value="unregistered">Unregistered</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={resetFilters} variant="outline" className="w-full">Reset Filters</Button>
        </div>

      </aside>
      <main className="flex-1 p-6 space-y-6">
        <div className="flex justify-end gap-2">
            <Button onClick={() => {localStorage.clear(); window.location.reload();}} variant="destructive" size="sm">
                Clear Data
            </Button>
            <ExcelDrop onPropertiesLoaded={handlePropertiesLoaded} />
            <Button onClick={handleExport} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
            </Button>
        </div>
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <p>Loading properties...</p>
          </div>
        ) : (
          <PropertyTable properties={filteredProperties} />
        )}
      </main>
    </div>
  );
}
