"use client";

import { useContestContext } from "@/contexts/ContestContext";
import { AsyncHookResponse } from "app/@types/AsyncHook.type";
import { Contest } from "app/@types/Raffle.types";
import { config } from "@/config/env";
import { ethers } from "ethers";
import { useEffect, useState } from "react";

const useContestData = (contestName: string): AsyncHookResponse<Contest> => {
  const { contestData: data, setContestData } = useContestContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const contractABI = require("@/constants/contractABI.json");
      try {
        setLoading(true);
        const { RPC_URL, CONTRACT_ADDRESS } = config;

        console.log("useContestData : RPC_URL :", RPC_URL);
        console.log("useContestData : CONTRACT_ADDRESS :", CONTRACT_ADDRESS);

        if (!RPC_URL || !CONTRACT_ADDRESS) {
          throw new Error("Missing environment variables");
        }

        // Connexion au provider Ethereum
        const provider = new ethers.JsonRpcProvider(RPC_URL);

        // Création de l'instance du contrat
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          contractABI,
          provider
        );

        // Appel de la méthode du smart contract
        const contestOnchainData = await contract.getContest(contestName);
        const { name, participants, prizes, randomSeed } = contestOnchainData;
        console.log("participants:", Object.values(participants));
        // console.log("prizes:", Object.values(prizes));
        // console.log("randomSeed:", randomSeed);
        const winnersOnchainData = await contract.getWinners(contestName);
        // console.log("winnersOnchainData:", winnersOnchainData);

        setContestData({
          name,
          participants: Object.values(winnersOnchainData),
          prizes: Object.values(prizes),
          randomSeed
        });
      } catch (err) {
        console.log("useContestData : Error :", err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [contestName]);

  return { data, loading, error };
};

export default useContestData;
