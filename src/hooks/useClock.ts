import { useEffect, useState } from "react";

/** 每秒跳一次的时钟（菜单栏/状态栏用） */
export function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
