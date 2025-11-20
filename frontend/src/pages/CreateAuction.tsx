import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image, Settings, Check, ChevronLeft, ChevronRight } from "lucide-react";
import React, { useState } from "react";
import { cn } from "@/lib/utils";

// Mock Label if not exists
const LabelMock = ({ children, className }: any) => <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}>{children}</label>;


const steps = [
    { id: 1, title: 'Select NFT', icon: Image },
    { id: 2, title: 'Auction Settings', icon: Settings },
    { id: 3, title: 'Confirm', icon: Check },
];

export default function CreateAuction() {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        nftContract: "",
        tokenId: "",
        reservePrice: "",
        duration: "3", // days
        type: "Vickrey"
    });

    const handleNext = () => {
        if (currentStep < 3) setCurrentStep(prev => prev + 1);
    };

    const handlePrevious = () => {
        if (currentStep > 1) setCurrentStep(prev => prev - 1);
    };

    return (
        <div className="min-h-screen bg-background-primary font-body">
            <Header />

            <main className="container mx-auto px-6 py-12">
                <div className="max-w-3xl mx-auto">
                    {/* Progress Steps */}
                    <div className="mb-12">
                        <div className="flex items-center justify-between">
                            {steps.map((step, idx) => (
                                <React.Fragment key={step.id}>
                                    <div className="flex flex-col items-center relative z-10">
                                        <div
                                            className={cn(
                                                'w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                                                currentStep >= step.id
                                                    ? 'bg-auction-gold border-auction-gold text-white shadow-lg shadow-auction-gold/20'
                                                    : 'bg-background-card border-auction-gold/30 text-text-secondary'
                                            )}
                                        >
                                            <step.icon className="w-5 h-5" />
                                        </div>
                                        <p className={cn(
                                            "text-sm mt-3 font-medium transition-colors",
                                            currentStep >= step.id ? "text-auction-gold" : "text-text-secondary"
                                        )}>{step.title}</p>
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div
                                            className={cn(
                                                'flex-1 h-0.5 mx-4 transition-colors duration-500',
                                                currentStep > step.id ? 'bg-auction-gold' : 'bg-auction-gold/30'
                                            )}
                                        />
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Step Content */}
                    <Card className="border-auction-gold/20 bg-background-card shadow-xl shadow-auction-gold/5">
                        <CardContent className="p-8 min-h-[400px]">
                            {currentStep === 1 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div>
                                        <h3 className="text-2xl font-display font-semibold text-text-primary mb-2">Select NFT to Auction</h3>
                                        <p className="text-text-secondary">Enter the contract address and token ID of the NFT you want to sell.</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <LabelMock>NFT Contract Address</LabelMock>
                                            <Input
                                                placeholder="0x..."
                                                className="mt-2 border-auction-gold/30"
                                                value={formData.nftContract}
                                                onChange={(e) => setFormData({ ...formData, nftContract: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <LabelMock>Token ID</LabelMock>
                                            <Input
                                                placeholder="1"
                                                className="mt-2 border-auction-gold/30"
                                                value={formData.tokenId}
                                                onChange={(e) => setFormData({ ...formData, tokenId: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div>
                                        <h3 className="text-2xl font-display font-semibold text-text-primary mb-2">Auction Settings</h3>
                                        <p className="text-text-secondary">Configure the parameters for your sealed-bid auction.</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <LabelMock>Reserve Price (ETH)</LabelMock>
                                            <Input
                                                type="number"
                                                placeholder="0.1"
                                                className="mt-2 border-auction-gold/30"
                                                value={formData.reservePrice}
                                                onChange={(e) => setFormData({ ...formData, reservePrice: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <LabelMock>Duration (Days)</LabelMock>
                                            <Input
                                                type="number"
                                                placeholder="3"
                                                className="mt-2 border-auction-gold/30"
                                                value={formData.duration}
                                                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <LabelMock>Auction Type</LabelMock>
                                            <div className="grid grid-cols-2 gap-4 mt-2">
                                                <div
                                                    className={cn(
                                                        "p-4 border rounded-lg cursor-pointer transition-all hover:border-auction-gold",
                                                        formData.type === "First-Price" ? "border-auction-gold bg-auction-champagne/20" : "border-input"
                                                    )}
                                                    onClick={() => setFormData({ ...formData, type: "First-Price" })}
                                                >
                                                    <p className="font-semibold">First-Price</p>
                                                    <p className="text-xs text-text-secondary mt-1">Highest bidder pays their bid amount.</p>
                                                </div>
                                                <div
                                                    className={cn(
                                                        "p-4 border rounded-lg cursor-pointer transition-all hover:border-auction-gold",
                                                        formData.type === "Vickrey" ? "border-auction-gold bg-auction-champagne/20" : "border-input"
                                                    )}
                                                    onClick={() => setFormData({ ...formData, type: "Vickrey" })}
                                                >
                                                    <p className="font-semibold">Vickrey (Second-Price)</p>
                                                    <p className="text-xs text-text-secondary mt-1">Highest bidder pays the second highest bid.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div>
                                        <h3 className="text-2xl font-display font-semibold text-text-primary mb-2">Confirm Creation</h3>
                                        <p className="text-text-secondary">Review your auction details before creating.</p>
                                    </div>

                                    <div className="bg-background-secondary/30 rounded-lg p-6 space-y-4 border border-auction-gold/10">
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">NFT Contract</span>
                                            <span className="font-mono">{formData.nftContract || "Not set"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Token ID</span>
                                            <span className="font-mono">{formData.tokenId || "Not set"}</span>
                                        </div>
                                        <div className="h-px bg-auction-gold/10 my-2" />
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Reserve Price</span>
                                            <span className="font-bold text-auction-gold">{formData.reservePrice || "0"} ETH</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Duration</span>
                                            <span>{formData.duration} Days</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Type</span>
                                            <span className="font-medium">{formData.type}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>

                        <CardFooter className="flex justify-between p-8 border-t border-auction-gold/20 bg-background-secondary/10">
                            <Button
                                variant="outline"
                                onClick={handlePrevious}
                                disabled={currentStep === 1}
                                className="border-auction-gold/30 hover:bg-auction-champagne hover:text-auction-gold"
                            >
                                <ChevronLeft className="mr-2 w-4 h-4" />
                                Back
                            </Button>
                            <Button
                                className="bg-auction-gold hover:bg-auction-bronze text-white px-8"
                                onClick={handleNext}
                            >
                                {currentStep === 3 ? 'Create Auction' : 'Next Step'}
                                {currentStep < 3 && <ChevronRight className="ml-2 w-4 h-4" />}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </main>
        </div>
    );
}
