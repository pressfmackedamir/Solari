import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
    endTime: bigint | number; // Unix timestamp (seconds) from blockchain
    className?: string;
    showSeconds?: boolean;
}

export const CountdownTimer = ({ endTime, className, showSeconds = true }: CountdownTimerProps) => {
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    function calculateTimeLeft() {
        // Convert blockchain timestamp (seconds) to milliseconds
        const endTimeMs = typeof endTime === 'bigint'
            ? Number(endTime) * 1000
            : endTime * 1000;

        const difference = endTimeMs - Date.now();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }

        return timeLeft as { days: number; hours: number; minutes: number; seconds: number };
    }

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [endTime]);

    const formatNumber = (num: number) => (num < 10 ? `0${num}` : num);

    if (Object.keys(timeLeft).length === 0) {
        return <span className={cn("text-red-600 font-semibold", className)}>Auction Ended</span>;
    }

    return (
        <div className={cn("font-mono", className)}>
            <span>{timeLeft.days}d </span>
            <span>{formatNumber(timeLeft.hours)}h </span>
            <span>{formatNumber(timeLeft.minutes)}m </span>
            {showSeconds && <span>{formatNumber(timeLeft.seconds)}s</span>}
        </div>
    );
};
