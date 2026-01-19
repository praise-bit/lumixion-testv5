import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import logo from "./assets/logo.png";

declare global {
  interface Window {
    ethereum?: any;
  }
}

const EXPECTED_CHAIN_ID = 11155111; // Sepolia example
const CONTRACT_ADDRESS = "0xYourContractAddressHere";

const ABI = [
  "function beneficiary() view returns (address)",
  "function totalReceived() view returns (uint256)",
  "function released() view returns (uint256)",
  "function releasableAmount() view returns (uint256)",
  "function release()"
];

const App = () => {
  const [account, setAccount] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [beneficiary, setBeneficiary] = useState<string>("");
  const [total, setTotal] = useState<string>("0");
  const [released, setReleased] = useState<string>("0");
  const [claimable, setClaimable] = useState<string>("0");

  const [contract, setContract] = useState<ethers.Contract | null>(null);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setError("MetaMask not detected");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();

      if (Number(network.chainId) !== EXPECTED_CHAIN_ID) {
        setError("Unsupported network");
        return;
      }

      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      const vestingContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        ABI,
        signer
      );

      setAccount(address);
      setContract(vestingContract);
      setError("");

      await loadContractData(vestingContract);
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
    }
  };

  const loadContractData = async (vestingContract: ethers.Contract) => {
    const [b, t, r, c] = await Promise.all([
      vestingContract.beneficiary(),
      vestingContract.totalReceived(),
      vestingContract.released(),
      vestingContract.releasableAmount()
    ]);

    setBeneficiary(b);
    setTotal(ethers.formatEther(t));
    setReleased(ethers.formatEther(r));
    setClaimable(ethers.formatEther(c));
  };

  const releaseFunds = async () => {
    if (!contract) return;

    try {
      setLoading(true);
      setError("");

      const tx = await contract.release();
      await tx.wait();

      await loadContractData(contract);
    } catch (err: any) {
      setError(err.reason || err.message || "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container py-6">
      <div className="flex items-center gap-4 mb-4">
        <img src={logo} alt="Logo" className="size-12" />
        <h1 className="text-2xl font-bold mb-0">Assessment Task</h1>
      </div>

      <a
        href="https://docs.google.com/document/d/1vBqBexgDLLfz4rgjkZZFgsJV9BuuxZX0Ft1KTBeCeHk/edit"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 mb-6 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg border border-blue-200"
      >
        Task Description
      </a>

      <div className="mb-8 p-6 border border-gray-300 rounded-lg">
        <h2 className="mb-4">MetaMask Wallet Integration</h2>

        {!account && (
          <button className="btn btn-primary mb-4" onClick={connectWallet}>
            Connect Wallet
          </button>
        )}

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {account && (
          <div className="space-y-2 mb-4 text-sm">
            <p><strong>Connected:</strong> {account}</p>
            <p><strong>Beneficiary:</strong> {beneficiary}</p>
            <p><strong>Total Vested:</strong> {total} ETH</p>
            <p><strong>Released:</strong> {released} ETH</p>
            <p><strong>Claimable:</strong> {claimable} ETH</p>
          </div>
        )}

        {account && (d
          <button
            className="btn btn-secondary"
            onClick={releaseFunds}
            disabled={loading || claimable === "0.0"}
          >
            {loading ? "Releasing..." : "Release ETH"}
          </button>
        )}
      </div>
    </section>
  );
};

export default App;
