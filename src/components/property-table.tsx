"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Property } from "@/data/properties";
import { Home, Zap } from "lucide-react";

export function PropertyTable({ properties }: { properties: Property[] }) {
  const formatPrice = (price: number | null) => {
    if (price === null) return "N/A";
    return new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getPriceFromText = (priceText: string) => {
    const match = priceText.match(/\$([\d,]+)/);
    if (match && match[1]) {
      return `$${match[1]}`;
    }
    return priceText;
  }


  return (
      <div className="rounded-lg border">
        <Table>
          <TableHeader className="bg-primary/10">
            <TableRow>
              <TableHead className="w-1/4">LOT / LOCATION / PROJECT</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead>PRICE</TableHead>
              <TableHead>FRONTAGE</TableHead>
              <TableHead>SIZE m²</TableHead>
              <TableHead>FEATURES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {properties.length > 0 ? (
              properties.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    <div className="font-bold">{p.address.split(',')[0]}</div>
                    <div className="text-xs text-muted-foreground">Lot {p.lot}, {p.address.split(',').slice(1).join(',').trim()}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={p.regoDue.toLowerCase() === 'registered' ? 'secondary' : 'default'}
                      className={p.regoDue.toLowerCase() === 'registered' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                    >
                      {p.regoDue.toLowerCase() === 'registered' ? 'Available' : p.regoDue}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold">{getPriceFromText(p.priceText)}</span>
                      {p.tags.map(tag => (
                        <Badge key={tag} variant="destructive" className="w-fit mt-1 text-xs bg-red-500/20 text-red-400 border-red-500/30">
                          <Zap className="w-3 h-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>{p.frontage}</TableCell>
                  <TableCell>{p.size} m²</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      {p.features && p.features.map(feature => (
                        <div key={feature} className="text-xs flex items-center gap-2">
                           <Home className="w-3 h-3" /> <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
  );
}
