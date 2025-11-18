import NumberTicker from "@/components/magicui/number-ticker";

const stats = [
    { label: "Total Auctions", value: 1245 },
    { label: "Active Auctions", value: 86 },
    { label: "Total Volume (ETH)", value: 5430 },
    { label: "Registered Users", value: 3200 },
];

export const StatsBar = () => {
    return (
        <section className="py-8 bg-background-card border-y border-auction-gold/20">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <div key={index} className="text-center group">
                            <div className="text-4xl font-display font-bold text-auction-gold mb-2 group-hover:scale-110 transition-transform duration-300">
                                <NumberTicker value={stat.value} />
                                {stat.label.includes("Volume") && "+"}
                            </div>
                            <p className="text-sm text-text-secondary uppercase tracking-wider font-medium">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
