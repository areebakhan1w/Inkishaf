import { useState, useEffect } from "react";
import { useGetMe } from "@workspace/api-client-react";

export function Header() {
  const [time, setTime] = useState(new Date());
  const { data: user } = useGetMe();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = time.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  const formattedTime = time.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <span className="font-bold text-primary tracking-widest uppercase text-lg">SHANAKHT AI</span>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2 text-sm font-mono text-gray-600 bg-gray-100 px-3 py-1.5 rounded-md border border-gray-200 shadow-inner">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>{formattedDate}</span>
          <span className="text-gray-400">|</span>
          <span className="font-bold">{formattedTime} PKT</span>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-sm font-medium text-gray-900">{user?.name || "Officer"}</span>
          <span className="text-xs text-gray-500 uppercase">{user?.role?.replace("_", " ") || "Tax Enforcement"}</span>
        </div>
      </div>
    </header>
  );
}
