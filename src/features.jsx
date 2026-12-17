import { createContext, useContext, useEffect, useState } from "react";
import { get } from "./api.js";

const none = { ai: false, uploads: false, billing: false, email: false, inviteOnly: false, spots: null, beta: false, whatsapp: false, google: false };
const Ctx = createContext({ ...none, ready: false });

export const useFeatures = () => useContext(Ctx);

export function FeaturesProvider({ children }) {
  const [f, setF] = useState({ ...none, ready: false });
  useEffect(() => {
    get("/features").then((d) => setF({ ...none, ...d, ready: true })).catch(() => setF({ ...none, ready: true }));
  }, []);
  return <Ctx.Provider value={f}>{children}</Ctx.Provider>;
}
