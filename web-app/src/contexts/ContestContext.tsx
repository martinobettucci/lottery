"use client";
import { createContext, useContext, useState } from "react";
import type { Contest } from "app/@types/Raffle.types";

type ContestContextType = {
  contestData: Contest | null;
  setContestData: (data: Contest) => void;
};

const ContestContext = createContext<ContestContextType | undefined>(undefined);

export const ContestProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [contestData, setContestData] = useState<Contest | null>(null);

  return (
    <ContestContext.Provider value={{ contestData, setContestData }}>
      {children}
    </ContestContext.Provider>
  );
};

export const useContestContext = () => {
  const context = useContext(ContestContext);
  if (context === undefined) {
    throw new Error("useContestContext must be used within a ContestProvider");
  }
  return context;
};
