import React, { useState, useEffect } from "react";

export default function CountdownTimer({
  targetDate,
}: {
  targetDate: Date | string;
}) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const difference = target - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        );
        const minutes = Math.floor(
          (difference % (1000 * 60 * 60)) / (1000 * 60),
        );
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({
          days,
          hours,
          minutes,
          seconds,
          isExpired: false,
        });
      } else {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isExpired) {
    return (
      <div className="text-red-500 font-semibold text-center p-4 border-2 border-red-200 rounded-lg bg-red-50">
        ⏰ Time Expired!
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-gray-600 mb-4 text-center">
        Time remaining until your portal locks down, pay up your fees before
        then.
      </p>
      <div className="flex justify-center items-center space-x-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {timeLeft.days}
          </div>
          <div className="text-sm text-gray-600">Days</div>
        </div>
        <div className="text-2xl text-gray-400">:</div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {timeLeft.hours.toString().padStart(2, "0")}
          </div>
          <div className="text-sm text-gray-600">Hours</div>
        </div>
        <div className="text-2xl text-gray-400">:</div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {timeLeft.minutes.toString().padStart(2, "0")}
          </div>
          <div className="text-sm text-gray-600">Minutes</div>
        </div>
        <div className="text-2xl text-gray-400">:</div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {timeLeft.seconds.toString().padStart(2, "0")}
          </div>
          <div className="text-sm text-gray-600">Seconds</div>
        </div>
      </div>
    </>
  );
}
