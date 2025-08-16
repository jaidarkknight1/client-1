"use client";

import * as React from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Property } from "@/data/properties";
import { savePropertiesToLocal, getPropertiesFromLocal } from "@/lib/local-storage";
import { Upload } from "lucide-react";

interface ExcelDropProps {
  onPropertiesLoaded: (properties: Property[]) => void;
}

export function ExcelDrop({ onPropertiesLoaded }: ExcelDropProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setIsLoading(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[worksheetName];
      const json: any[] = XLSX.utils.sheet_to_json(worksheet);

      const parsePrice = (priceGuide: string | number): { price: number | null; tags: string[] } => {
        if (typeof priceGuide === 'number') {
          return { price: priceGuide, tags: [] };
        }
        if (typeof priceGuide !== 'string') {
          return { price: null, tags: [] };
        }
    
        const priceMatch = priceGuide.match(/\$([\d,]+)/);
        const price = priceMatch ? parseInt(priceMatch[1].replace(/,/g, ""), 10) : null;
    
        const tagMatch = priceGuide.match(/\(([^)]+)\)/);
        const tags = tagMatch ? tagMatch[1].split(',').map(tag => tag.trim()) : [];
        
        return { price, tags };
      }

      console.log('Total rows parsed:', json.length);
      
      if (!json || json.length === 0) {
        throw new Error("No data found in file");
      }

      const validRows = json.filter(row => {
        const values = Object.values(row);
        return values.some(value => value !== null && value !== undefined && String(value).trim() !== '');
      });
      
      console.log('Valid rows found:', validRows.length);
      
      const newProperties: Property[] = validRows.map((row, index) => {
        const priceGuide = row.priceText || "";
        const { price, tags } = parsePrice(priceGuide);
        return {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${index}`,
          lot: String(row.lot || ""),
          frontage: String(row.frontage || ""),
          size: Number(row.size) || null,
          address: String(row.address || ""),
          price: price,
          priceText: String(priceGuide),
          regoDue: String(row.regoDue || ""),
          tags: tags,
          features: [],
        };
      });

      // Save to local storage and get all properties
      savePropertiesToLocal(newProperties);
      const allProperties = getPropertiesFromLocal();
      
      onPropertiesLoaded(allProperties);
      toast({
        title: "Success",
        description: `${validRows.length} properties uploaded successfully.`,
      });
    } catch (error) {
      console.error("Error processing file:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to process file: ${errorMessage}`,
      });
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  return (
    <div>
      <Input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".xlsx, .xls, .csv"
      />
      <Button onClick={handleClick} disabled={isLoading} variant="outline">
        {isLoading ? (
          "Loading..."
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" /> Upload
          </>
        )}
      </Button>
    </div>
  );
}
