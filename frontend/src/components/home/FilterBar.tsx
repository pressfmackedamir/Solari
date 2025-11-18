import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Mock Select component since shadcn/ui Select is complex and requires multiple files.
// For simplicity in this demo, I'll use a basic HTML select styled to look similar or implement a simplified version.
// Actually, I should probably implement the full Select if I want it to look good.
// Let's stick to a simpler implementation for now or use the standard HTML select with custom styling if shadcn select is too heavy to scaffold right now.
// Wait, I can just use the standard HTML select for now to save time on scaffolding all shadcn select parts, 
// or I can implement a basic version of the Select component.
// Let's try to implement a basic version using standard HTML select but styled.

export const FilterBar = () => {
    return (
        <section className="py-6 bg-background-secondary/30 border-b border-auction-gold/10">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    {/* Status Filters */}
                    <div className="flex gap-2">
                        <Badge variant="outline" className="cursor-pointer bg-auction-gold text-white border-auction-gold hover:bg-auction-gold/90 px-4 py-1.5">
                            All
                        </Badge>
                        <Badge variant="outline" className="cursor-pointer hover:bg-auction-champagne hover:text-auction-gold border-auction-gold/30 px-4 py-1.5 transition-colors">
                            Active
                        </Badge>
                        <Badge variant="outline" className="cursor-pointer hover:bg-auction-champagne hover:text-auction-gold border-auction-gold/30 px-4 py-1.5 transition-colors">
                            Ended
                        </Badge>
                    </div>

                    <div className="flex gap-4 w-full md:w-auto">
                        {/* Auction Type */}
                        <Select defaultValue="all">
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Auction Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="first">First-Price</SelectItem>
                                <SelectItem value="vickrey">Vickrey</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Search Box */}
                        <div className="relative w-full md:w-[300px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                            <Input
                                placeholder="Search NFT name..."
                                className="pl-10 border-auction-gold/30 focus:border-auction-gold"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
