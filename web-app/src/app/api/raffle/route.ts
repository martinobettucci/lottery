import { Contract, ethers, JsonRpcProvider, Wallet } from "ethers";
import { NextResponse } from "next/server";

export async function POST(request: Request): Promise<NextResponse> {
  if (request.method !== "POST") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { name, prizes, participants } = await request.json();
    const { PRIVATE_KEY, NEXT_PUBLIC_CONTRACT_ADDRESS, NEXT_PUBLIC_RPC_URL } =
      process.env;

    if (!PRIVATE_KEY || !NEXT_PUBLIC_CONTRACT_ADDRESS) {
      return NextResponse.json(
        { error: "Private key or contract address not found" },
        { status: 500 }
      );
    }

    const abiJson = require("@/constants/contractABI.json");

    const provider = new JsonRpcProvider(NEXT_PUBLIC_RPC_URL);

    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

    const contract = new Contract(
      NEXT_PUBLIC_CONTRACT_ADDRESS,
      abiJson,
      wallet
    );

    const tx = await contract.createAndExecuteRaffle(
      name,
      prizes,
      participants
    );

    const receipt = await tx.wait();

    const response = {
      receipt: receipt,
    };
    return NextResponse.json(response);
  } catch (error) {
    console.log(error);
    const errorMessage = (error as Error).message;
    console.error("API server Error:", errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
